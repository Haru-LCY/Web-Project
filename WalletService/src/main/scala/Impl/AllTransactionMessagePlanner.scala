package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.UserService.UserRole
import Objects.WalletService.{Transaction, TransactionResponse, TransactionType}
import Utils.WalletManagementProcess.createTransaction
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import io.circe.syntax.*
import org.joda.time.DateTime
import org.slf4j.LoggerFactory

/**
 * Planner to fetch all transaction records for a user.
 *
 * @param userToken The token of the user whose transactions are to be fetched.
 * @param planContext The context for the plan execution.
 */
case class AllTransactionMessagePlanner(
                                       userToken: String,
                                       override val planContext: PlanContext
                                     ) extends Planner[List[Transaction]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[List[Transaction]] = {
    for {
      // 验证用户身份
      user <- GetUserInfoMessage(userToken).send
      userID <- IO.pure(user.userID)

      // 验证用户角色为店铺管理员
      _ <- if (user.role != UserRole.Store) {
        IO.raiseError(new IllegalArgumentException(s"只有店铺管理员可以获取所有交易，当前用户角色: ${user.role.toString}"))
      } else {
        IO.unit
      }


      // 2. Retrieve all transactions from the database using the provided function
      transactions <- getAllTransactions()
      _ <- IO(logger.info(s"Successfully retrieved ${transactions.length} transactions for user ID: ${userID}"))

    } yield transactions
  }

  /**
   * Retrieves all transaction records for a given user from the transaction_table.
   *
   * @param userID The ID of the user.
   * @return An IO containing a list of the user's transactions.
   */
  private def getAllTransactions()(using PlanContext): IO[List[Transaction]] = {
    val selectAllSql =
      s"""
         |SELECT * FROM ${schemaName}.transaction_table ORDER BY timestamp DESC
         |""".stripMargin

    for {
      _ <- IO(logger.info(s"Executing query to retrieve all transactions"))
      resultJsonList <- readDBRows(selectAllSql, Nil)
      transactions <- resultJsonList.traverse(json => IO.fromEither(json.as[Transaction]))
      _ <- IO(logger.info(s"Successfully decoded ${transactions.length} transactions"))
    } yield transactions
  }
}

