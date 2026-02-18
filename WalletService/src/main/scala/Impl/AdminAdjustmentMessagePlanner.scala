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

case class AdminAdjustmentMessagePlanner(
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

      // 验证用户角色为店铺管理员
      _ <- if (admin.role != UserRole.Store) {
        IO.raiseError(new IllegalArgumentException(s"只有店铺管理员可以调整用户钱包，当前用户角色: ${admin.role.toString}"))
      } else {
        IO.unit
      }

      // 验证调整金额不为0
      _ <- if (amount == 0) {
        IO.raiseError(new IllegalArgumentException("调整金额不能为0"))
      } else {
        IO.unit
      }

      // 验证目标用户存在
      _ <- validateTargetUser(targetUserID)

      // 创建管理员调整交易
      _ <- IO(logger.info(s"开始处理管理员调整交易，管理员ID: ${adminID}，目标用户ID: ${targetUserID}，调整金额: ${amount}"))
      transactionID <- createTransaction(targetUserID, None, amount, TransactionType.AdminAdjustment)

      _ <- IO(logger.info(s"管理员调整交易创建成功，交易ID: ${transactionID}，管理员ID: ${adminID}，目标用户ID: ${targetUserID}，调整金额: ${amount}"))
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
}
