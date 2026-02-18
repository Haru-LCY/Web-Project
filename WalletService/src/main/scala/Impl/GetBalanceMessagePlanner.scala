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

// No case class for the response is needed anymore

case class GetBalanceMessagePlanner(
                                  userToken: String,
                                  override val planContext: PlanContext
                                ) extends Planner[Double] { // Changed Planner[BalanceResponse] to Planner[Double]

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[Double] = { // Changed return type to IO[Double]
    for {
      // 1. Get user information from the token
      user <- GetUserInfoMessage(userToken).send
      userID <- IO.pure(user.userID)
      _ <- IO(logger.info(s"Fetching balance for user: ${user.username} (ID: ${userID})"))

      // 2. Retrieve the current balance from the database
      balance <- getCurrentBalance(userID)
      _ <- IO(logger.info(s"Successfully retrieved balance for user ID: ${userID}"))

    } yield balance // Yield the balance directly, without wrapping it in BalanceResponse
  }

  /**
   * Retrieves the current balance for a given user from the wallet table.
   *
   * @param userID The ID of the user.
   * @return An IO containing the user's balance as a Double.
   * @throws RuntimeException if the wallet for the user does not exist or if the balance data is corrupt.
   */
  private def getCurrentBalance(userID: String)(using PlanContext): IO[Double] = {
    val selectBalanceSql = s"""
      SELECT balance FROM ${schemaName}.wallet_table WHERE user_id = ?
    """
    val selectBalanceParams = List(SqlParameter("String", userID))

    for {
      _ <- IO(logger.info(s"Executing balance query for user ID: ${userID}"))
      result <- readDBJsonOptional(selectBalanceSql, selectBalanceParams)
      balance <- result match {
        case Some(json) =>
          // Decode the 'balance' field from the returned JSON
          json.hcursor.get[Double]("balance") match {
            case Right(balanceValue) => IO.pure(balanceValue)
            case Left(error) =>
              logger.error(s"Failed to decode balance for user ID: ${userID}. Error: ${error.getMessage}")
              IO.raiseError(new RuntimeException(s"Could not parse balance information: ${error.getMessage}"))
          }
        case None =>
          // Handle case where the user has no wallet entry
          logger.error(s"Wallet not found for user ID: ${userID}")
          IO.raiseError(new RuntimeException(s"User wallet does not exist, user ID: ${userID}"))
      }
    } yield balance
  }
}