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

case class PenaltyMessagePlanner(
                                  userToken: String,
                                  targetUserID: String,
                                  amount: Double,
                                  override val planContext: PlanContext
                                ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
      // 验证管理员身份
      admin <- GetUserInfoMessage(userToken).send
      adminID <- IO.pure(admin.userID)

      // 验证用户角色为管理员
      _ <- if (admin.role != UserRole.Store) {
        IO.raiseError(new IllegalArgumentException(s"只有店铺管理员可以执行违约扣款，当前用户角色: ${admin.role.toString}"))
      } else {
        IO.unit
      }

      // 验证扣款金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException(s"扣款金额必须为正数，当前金额: ${amount}"))
      } else {
        IO.unit
      }

      // 验证目标用户钱包存在
      _ <- validateTargetUser(targetUserID)

      // 验证目标用户钱包余额是否足够
      _ <- validateTargetUserBalance(targetUserID, amount)

      // 创建违约扣款交易
      _ <- IO(logger.info(s"开始处理违约扣款交易，管理员ID: ${adminID}，目标用户ID: ${targetUserID}，扣款金额: ${amount}"))
      transactionID <- createTransaction(targetUserID, None, -amount, TransactionType.Penalty)

      _ <- IO(logger.info(s"违约扣款交易创建成功，交易ID: ${transactionID}，管理员ID: ${adminID}，目标用户ID: ${targetUserID}，扣款金额: ${amount}"))
    } yield TransactionResponse(transactionID)
  }

  private def validateTargetUser(targetUserID: String)(using PlanContext): IO[Unit] = {
    val selectUserSql = s"""
      SELECT user_id FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectUserParams = List(SqlParameter("String", targetUserID))

    for {
      _ <- IO(logger.info(s"验证目标用户钱包存在，用户ID: ${targetUserID}"))
      result <- readDBJsonOptional(selectUserSql, selectUserParams)
      _ <- result match {
        case Some(_) => IO.unit // 用户钱包存在
        case None => IO.raiseError(new RuntimeException(s"目标用户钱包不存在，用户ID: ${targetUserID}"))
      }
    } yield ()
  }

  private def validateTargetUserBalance(targetUserID: String, amount: Double)(using PlanContext): IO[Unit] = {
    val selectBalanceSql = s"""
      SELECT balance FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectBalanceParams = List(SqlParameter("String", targetUserID))

    for {
      _ <- IO(logger.info(s"验证目标用户钱包余额，用户ID: ${targetUserID}，所需扣款金额: ${amount}"))
      result <- readDBJsonOptional(selectBalanceSql, selectBalanceParams)
      _ <- result match {
        case Some(json) =>
          val balance = json.hcursor.downField("balance").as[Double].getOrElse(0.0)
          if (balance >= amount) {
            IO(logger.info(s"目标用户钱包余额充足，当前余额: ${balance}，扣款金额: ${amount}"))
          } else {
            IO.raiseError(new RuntimeException(s"目标用户钱包余额不足，当前余额: ${balance}，扣款金额: ${amount}"))
          }
        case None => IO.raiseError(new RuntimeException(s"目标用户钱包不存在，用户ID: ${targetUserID}"))
      }
    } yield ()
  }
}
