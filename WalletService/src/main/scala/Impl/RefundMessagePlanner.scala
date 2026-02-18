package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Utils.WalletManagementProcess.createTransaction
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import org.joda.time.DateTime
import cats.implicits.*
import Common.DBAPI.*
import Common.API.{PlanContext, Planner}
import cats.effect.IO
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Objects.WalletService.{TransactionType, TransactionResponse}
import Objects.UserService.UserRole

case class RefundMessagePlanner(
                                userToken: String,
                                orderID: String,
                                amount: Double,
                                override val planContext: PlanContext
                              ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
      user <- GetUserInfoMessage(userToken).send
      userID <- IO.pure(user.userID)

      // 验证用户角色为买家
      _ <- if (user.role != UserRole.Buyer) {
        IO.raiseError(new IllegalArgumentException(s"只有买家可以申请退款，当前用户角色: ${user.role.toString}"))
      } else {
        IO.unit
      }

      // 验证退款金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException("退款金额必须大于0"))
      } else {
        IO.unit
      }

      // 验证订单是否存在以及是否有相关的支付记录
      _ <- validateOrderPayment(userID, orderID, amount)

      // 创建退款交易（传入正数金额）
      _ <- IO(logger.info(s"开始处理退款交易，用户ID: ${userID}，订单ID: ${orderID}，退款金额: ${amount}"))
      transactionID <- createTransaction(userID, Some(orderID), amount, TransactionType.Refund)

      _ <- IO(logger.info(s"退款交易创建成功，交易ID: ${transactionID}，用户ID: ${userID}，订单ID: ${orderID}，退款金额: ${amount}"))
    } yield TransactionResponse(transactionID)
  }

  private def validateOrderPayment(userID: String, orderID: String, refundAmount: Double)(using PlanContext): IO[Unit] = {
    val selectPaymentSql = s"""
      SELECT amount FROM ${schemaName}.transaction_table 
      WHERE user_id = ? AND order_id = ? AND transaction_type = '下单支付'
      ORDER BY timestamp DESC
      LIMIT 1
    """
    val selectPaymentParams = List(
      SqlParameter("String", userID),
      SqlParameter("String", orderID)
    )

    for {
      _ <- IO(logger.info(s"验证订单支付记录，用户ID: ${userID}，订单ID: ${orderID}"))
      result <- readDBJsonOptional(selectPaymentSql, selectPaymentParams)
      _ <- result match {
        case Some(json) => 
          try {
            val paymentAmount = decodeField[Double](json, "amount")
            // 支付金额是负数，退款金额应该不超过支付金额的绝对值
            if (refundAmount > Math.abs(paymentAmount)) {
              IO.raiseError(new IllegalArgumentException(s"退款金额(${refundAmount})不能超过支付金额(${Math.abs(paymentAmount)})"))
            } else {
              IO.unit
            }
          } catch {
            case e: Exception => IO.raiseError(new RuntimeException(s"无法解析支付记录: ${e.getMessage}"))
          }
        case None => IO.raiseError(new RuntimeException(s"未找到订单${orderID}的支付记录，无法进行退款"))
      }
    } yield ()
  }
}
