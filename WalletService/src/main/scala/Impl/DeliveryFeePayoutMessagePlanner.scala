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

case class DeliveryFeePayoutMessagePlanner(
                                          //  userToken: String,
                                            riderID: String,
                                            orderID: String,
                                            amount: Double,
                                            override val planContext: PlanContext
                                          ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
//      // 验证用户身份
//      user <- GetUserInfoMessage(userToken).send
//      userID <- IO.pure(user.userID)
//
//      // 验证用户角色为店铺管理员
//      _ <- if (user.role != UserRole.Store) {
//        IO.raiseError(new IllegalArgumentException(s"只有店铺管理员可以支付配送费，当前用户角色: ${user.role.toString}"))
//      } else {
//        IO.unit
//      }

      // 验证配送费金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException(s"配送费金额必须为正数，当前金额: ${amount}"))
      } else {
        IO.unit
      }

      // 验证订单ID不为空
      _ <- if (orderID.trim.isEmpty) {
        IO.raiseError(new IllegalArgumentException("订单ID不能为空"))
      } else {
        IO.unit
      }

      // 验证骑手钱包存在
      _ <- validateRiderWallet(riderID)

//      // 验证店铺钱包余额是否足够
//      _ <- validateStoreBalance(userID, amount)

//      // 从店铺钱包扣除配送费
//      _ <- IO(logger.info(s"开始从店铺钱包扣除配送费，店铺用户ID: ${userID}，扣除金额: ${amount}"))
//      storeDebitTransactionID <- createTransaction(userID, Some(orderID), -amount, TransactionType.DeliveryFeePayout)

      // 向骑手钱包增加配送费
      _ <- IO(logger.info(s"开始向骑手钱包增加配送费，骑手用户ID: ${riderID}，增加金额: ${amount}"))
      riderCreditTransactionID <- createTransaction(riderID, Some(orderID), amount, TransactionType.DeliveryFeePayout)

//      _ <- IO(logger.info(s"配送费支付成功，店铺扣费交易ID: ${storeDebitTransactionID}，骑手收费交易ID: ${riderCreditTransactionID}，订单ID: ${orderID}，金额: ${amount}"))
    } yield TransactionResponse(riderCreditTransactionID)
  }

  private def validateRiderWallet(riderID: String)(using PlanContext): IO[Unit] = {
    val selectRiderSql = s"""
      SELECT user_id FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectRiderParams = List(SqlParameter("String", riderID))

    for {
      _ <- IO(logger.info(s"验证骑手钱包存在，骑手用户ID: ${riderID}"))
      result <- readDBJsonOptional(selectRiderSql, selectRiderParams)
      _ <- result match {
        case Some(_) => IO.unit // 骑手钱包存在
        case None => IO.raiseError(new RuntimeException(s"骑手钱包不存在，骑手用户ID: ${riderID}"))
      }
    } yield ()
  }

  private def validateStoreBalance(userID: String, amount: Double)(using PlanContext): IO[Unit] = {
    val selectBalanceSql = s"""
      SELECT balance FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectBalanceParams = List(SqlParameter("String", userID))

    for {
      _ <- IO(logger.info(s"验证店铺钱包余额，用户ID: ${userID}，所需金额: ${amount}"))
      result <- readDBJsonOptional(selectBalanceSql, selectBalanceParams)
      _ <- result match {
        case Some(json) =>
          val balance = json.hcursor.downField("balance").as[Double].getOrElse(0.0)
          if (balance >= amount) {
            IO(logger.info(s"店铺钱包余额充足，当前余额: ${balance}，所需金额: ${amount}"))
          } else {
            IO.raiseError(new RuntimeException(s"店铺钱包余额不足，当前余额: ${balance}，所需金额: ${amount}"))
          }
        case None => IO.raiseError(new RuntimeException(s"店铺钱包不存在，用户ID: ${userID}"))
      }
    } yield ()
  }
}
