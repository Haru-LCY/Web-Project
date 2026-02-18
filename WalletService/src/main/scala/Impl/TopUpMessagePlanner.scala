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

case class TopUpMessagePlanner(
                               userToken: String,
                               amount: Double,
                               override val planContext: PlanContext
                             ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
      user <- GetUserInfoMessage(userToken).send
      userID <- IO.pure(user.userID)

      // 验证充值金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException("充值金额必须大于0"))
      } else {
        IO.unit
      }

      // 创建充值交易
      _ <- IO(logger.info(s"开始处理充值交易，用户ID: ${userID}，充值金额: ${amount}"))
      transactionID <- createTransaction(userID, None, amount, TransactionType.TopUp)

      _ <- IO(logger.info(s"充值交易创建成功，交易ID: ${transactionID}，用户ID: ${userID}，充值金额: ${amount}"))
    } yield TransactionResponse(transactionID)
  }
}
