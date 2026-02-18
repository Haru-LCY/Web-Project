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

case class PaymentMessagePlanner(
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
        IO.raiseError(new IllegalArgumentException(s"只有买家可以进行支付，当前用户角色: ${user.role.toString}"))
      } else {
        IO.unit
      }

      // 验证支付金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException("支付金额必须大于0"))
      } else {
        IO.unit
      }

      // 检查用户余额是否足够
      currentBalance <- getCurrentBalance(userID)
      _ <- if (currentBalance < amount) {
        IO.raiseError(new IllegalArgumentException(s"余额不足，当前余额: ${currentBalance}，需要支付: ${amount}"))
      } else {
        IO.unit
      }

      // 创建支付交易（传入负数金额）
      _ <- IO(logger.info(s"开始处理支付交易，用户ID: ${userID}，订单ID: ${orderID}，支付金额: ${amount}"))
      transactionID <- createTransaction(userID, Some(orderID), -amount, TransactionType.Payment)

      _ <- IO(logger.info(s"支付交易创建成功，交易ID: ${transactionID}，用户ID: ${userID}，订单ID: ${orderID}，支付金额: ${amount}"))
    } yield TransactionResponse(transactionID)
  }

  private def getCurrentBalance(userID: String)(using PlanContext): IO[Double] = {
    val selectBalanceSql = s"""
      SELECT balance FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectBalanceParams = List(SqlParameter("String", userID))

    for {
      _ <- IO(logger.info(s"查询用户余额，用户ID: ${userID}"))
      result <- readDBJsonOptional(selectBalanceSql, selectBalanceParams)
      balance <- result match {
        case Some(json) => 
          try {
            val balanceValue = decodeField[Double](json, "balance")
            IO.pure(balanceValue)
          } catch {
            case e: Exception => IO.raiseError(new RuntimeException(s"无法解析余额信息: ${e.getMessage}"))
          }
        case None => IO.raiseError(new RuntimeException(s"用户钱包不存在，用户ID: ${userID}"))
      }
    } yield balance
  }
}
