package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.UserService.UserRole
import Objects.WalletService.{TransactionResponse, TransactionType, WalletResponse}
import Utils.WalletManagementProcess.{createTransaction, createWallet}
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import io.circe.syntax.*
import org.joda.time.DateTime
import org.slf4j.LoggerFactory

case class AfterSalesMoneyMessagePlanner(
                                          userToken: String,
                                          orderID: String,
                                          riderID: String,
                                          buyerID: String,
                                          rider_amount: Double,
                                          buyer_amount: Double,
                                          override val planContext: PlanContext
                                        ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
      // 获取并验证用户身份
      userInfo <- GetUserInfoMessage(userToken).send
      _ <- if (userInfo.role != UserRole.Store)
        IO.raiseError(new IllegalArgumentException(s"只有店铺可以执行该操作，当前角色为: ${userInfo.role}"))
      else IO.unit

      // 验证金额
      _ <- if (buyer_amount < 0 || rider_amount < 0)
        IO.raiseError(new IllegalArgumentException("退款和罚款金额必须都大于0"))
      else IO.unit

      // 验证用户钱包
      _ <- validateUserWallet(buyerID)
      _ <- validateUserWallet(riderID)
      _ <- validateTargetUserBalance(riderID, rider_amount)

      // 创建退款交易
      refundTransactionID <- createTransaction(buyerID, Some(orderID), buyer_amount, TransactionType.Refund)
      _ <- IO(logger.info(s"退款成功: $refundTransactionID"))

      // 创建罚款交易
      penaltyTransactionID <- createTransaction(riderID, Some(orderID), -rider_amount, TransactionType.Penalty)
      _ <- IO(logger.info(s"罚款成功: $penaltyTransactionID"))

    } yield TransactionResponse(refundTransactionID) // 只返回退款 ID
  }

  private def validateUserWallet(userID: String)(using PlanContext): IO[Unit] = {
    val sql = s"SELECT user_id FROM ${schemaName}.wallet_table WHERE user_id = ?"
    val params = List(SqlParameter("String", userID))
    for {
      result <- readDBJsonOptional(sql, params)
      _ <- result match {
        case Some(_) => IO.unit
        case None => IO.raiseError(new RuntimeException(s"用户 $userID 的钱包不存在"))
      }
    } yield ()
  }

  private def validateTargetUserBalance(userID: String, amount: Double)(using PlanContext): IO[Unit] = {
    val sql = s"SELECT balance FROM ${schemaName}.wallet_table WHERE user_id = ?"
    val params = List(SqlParameter("String", userID))
    for {
      result <- readDBJsonOptional(sql, params)
      _ <- result match {
        case Some(json) =>
          val balance = json.hcursor.downField("balance").as[Double].getOrElse(0.0)
          if (balance >= amount) IO.unit
          else IO.raiseError(new RuntimeException(s"余额不足，用户 $userID 当前余额: $balance，需要扣除: $amount"))
        case None =>
          IO.raiseError(new RuntimeException(s"无法获取用户 $userID 的余额信息"))
      }
    } yield ()
  }
}
