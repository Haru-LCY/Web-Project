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

case class WithdrawMessagePlanner(
                                  userToken: String,
                                  amount: Double,
                                  override val planContext: PlanContext
                                ) extends Planner[TransactionResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[TransactionResponse] = {
    for {
      user <- GetUserInfoMessage(userToken).send
      userID <- IO.pure(user.userID)

      // 验证提现金额为正数
      _ <- if (amount <= 0) {
        IO.raiseError(new IllegalArgumentException("提现金额必须大于0"))
      } else {
        IO.unit
      }

      // 检查用户余额是否足够
      currentBalance <- getCurrentBalance(userID)
      _ <- if (currentBalance < amount) {
        IO.raiseError(new IllegalArgumentException(s"余额不足，当前余额: ${currentBalance}，需要提现: ${amount}"))
      } else {
        IO.unit
      }

      // 检查提现限额（假设每日最大提现5000元）
      _ <- validateDailyWithdrawLimit(userID, amount)

      // 创建提现交易（传入负数金额）
      _ <- IO(logger.info(s"开始处理提现交易，用户ID: ${userID}，提现金额: ${amount}"))
      transactionID <- createTransaction(userID, None, -amount, TransactionType.Withdraw)

      _ <- IO(logger.info(s"提现交易创建成功，交易ID: ${transactionID}，用户ID: ${userID}，提现金额: ${amount}"))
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

  private def validateDailyWithdrawLimit(userID: String, amount: Double)(using PlanContext): IO[Unit] = {
    val dailyLimit = 5000.0 // 每日提现限额
    val today = DateTime.now().toDateMidnight.toDateTime
    
    val selectTodayWithdrawSql = s"""
      SELECT COALESCE(SUM(ABS(amount)), 0) as total_withdraw 
      FROM ${schemaName}.transaction_table 
      WHERE user_id = ? AND transaction_type = '提现' 
      AND timestamp >= ?
    """
    val selectTodayWithdrawParams = List(
      SqlParameter("String", userID),
      SqlParameter("DateTime", encodeDateTime(today).noSpaces)
    )

    for {
      _ <- IO(logger.info(s"检查用户今日提现限额，用户ID: ${userID}"))
      result <- readDBJsonOptional(selectTodayWithdrawSql, selectTodayWithdrawParams)
      todayWithdraw <- result match {
        case Some(json) => 
          try {
            val totalWithdraw = decodeField[Double](json, "total_withdraw")
            IO.pure(totalWithdraw)
          } catch {
            case e: Exception => IO.pure(0.0) // 如果解析失败，默认为0
          }
        case None => IO.pure(0.0)
      }
      _ <- if (todayWithdraw + amount > dailyLimit) {
        IO.raiseError(new IllegalArgumentException(s"超过每日提现限额，今日已提现: ${todayWithdraw}，限额: ${dailyLimit}，本次提现: ${amount}"))
      } else {
        IO.unit
      }
    } yield ()
  }
}
