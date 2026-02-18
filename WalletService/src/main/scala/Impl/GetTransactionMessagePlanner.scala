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
import Objects.WalletService.{Transaction, TransactionResponse, TransactionType}
import Objects.UserService.UserRole

/**
 * Planner to fetch all transaction records for a user.
 *
 * @param userToken The token of the user whose transactions are to be fetched.
 * @param planContext The context for the plan execution.
 */
case class GetTransactionMessagePlanner(
                                       userToken: String,
                                       override val planContext: PlanContext
                                     ) extends Planner[List[Transaction]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[List[Transaction]] = {
    for {
      // 1. Get user information from the token
      user <- GetUserInfoMessage(userToken).send
      userID = user.userID // Directly use the userID from the user object
      _ <- IO(logger.info(s"Fetching all transactions for user: ${user.username} (ID: ${userID})"))

      // 2. Retrieve all transactions from the database using the provided function
      transactions <- getTransactionsByUserID(userID)
      _ <- IO(logger.info(s"Successfully retrieved ${transactions.length} transactions for user ID: ${userID}"))

    } yield transactions
  }

  /**
   * Retrieves all transaction records for a given user from the transaction_table.
   *
   * @param userID The ID of the user.
   * @return An IO containing a list of the user's transactions.
   */
  private def getTransactionsByUserID(userID: String)(using PlanContext): IO[List[Transaction]] = {
    val selectTransactionsSql =
      s"""
        SELECT * FROM ${schemaName}.transaction_table WHERE user_id = ? ORDER BY timestamp DESC
      """.stripMargin

    val selectTransactionsParams = List(SqlParameter("String", userID))

    for {
      _ <- IO(logger.info(s"Executing transaction history query for userID: $userID"))
      resultJsonList <- readDBRows(selectTransactionsSql, selectTransactionsParams)
      // Traverse the list of JSON objects and decode each into a Transaction.
      // IO.fromEither will fail the entire IO if any single decoding fails.
      transactions <- resultJsonList.traverse(json => IO.fromEither(json.as[Transaction]))
      _ <- IO(logger.info(s"Found ${transactions.length} transactions for userID: $userID"))
    } yield transactions
  }
}

