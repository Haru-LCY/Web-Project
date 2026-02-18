package Impl


import Utils.UserManagementProcess.getUserInfo
import Objects.UserService.LoginResponse
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import cats.effect.IO
import io.circe.*
import io.circe.generic.auto.*
import org.slf4j.LoggerFactory
import Common.API.PlanContext
import Common.API.Planner
import Utils.UserAuthenticationProcess.generateToken

case class LoginUserMessagePlanner(
    username: String,
    password: String,
    override val planContext: PlanContext
) extends Planner[LoginResponse] {
  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using planContext: PlanContext): IO[LoginResponse] = {
    for {
      // Step 1: Fetch user record by username
      _ <- IO(logger.info(s"[Step 1.1] Fetching user record by username=${username}"))
      userJsonOpt <- fetchUserInfoFromDB(username)

      loginResponse <- userJsonOpt match {
        case None =>
          // User not found
          IO(logger.warn(s"[Step 1.2] No user found for username=${username}. Login failed.")) >>
            IO.raiseError(new IllegalArgumentException("User Not Found"))

        case Some(userJson) =>
          for {
            // Step 2: Validate password
            isPasswordValid <- validatePassword(password, userJson)
            response <- if (!isPasswordValid) {
                IO(logger.warn(s"[Step 2.2] Incorrect password for username=${username}. Login failed.")) >>
                  IO.raiseError(new IllegalArgumentException("Wrong password"))
            } else {
              // Step 3: Fetch and build user details for successful login
              for{
                userID <- IO(decodeField[String](userJson, "user_id"))
                _ <- IO(logger.info(s"[Step 3.1] Fetching detailed user info for userID=${userID}"))
                resp <- buildLoginSuccessResponse(userID)
              }yield resp
            }
          } yield response
      }
    } yield loginResponse
  }

  /** Fetch User Info by Username */
  private def fetchUserInfoFromDB(username: String)(using PlanContext): IO[Option[Json]] = {
    val sql =
      s"""
         |SELECT * FROM ${schemaName}.user_table WHERE username = ?;
         """.stripMargin
    for {
      _ <- IO(logger.info(s"[Step 1.1.1] Executing SQL query to fetch user info for username=${username}"))
      result <- readDBJsonOptional(sql, List(SqlParameter("String", username)))
    } yield result
  }
  /** Fetch User Password by UserID */
  private def fetchUserPasswordFromDB(userID: String)(using PlanContext): IO[Option[Json]] = {
    val sql =
      s"""
         |SELECT * FROM ${schemaName}.user_password_table WHERE user_id = ?;
           """.stripMargin
    for {
      _ <- IO(logger.info(s"[Step 2.1] Executing SQL query to fetch user password for user_id=${userID}"))
      result <- readDBJsonOptional(sql, List(SqlParameter("String", userID)))
    } yield result
  }
  /** Step 2: Validate Password */
  private def validatePassword(
      inputPassword: String,
      userJson: Json
  )(using PlanContext): IO[Boolean] = {
    for {
      userID <- IO(decodeField[String](userJson, "user_id"))
      userJsonOpt <- fetchUserPasswordFromDB(userID)
      isMatch <- userJsonOpt match {
        case None =>
          IO {
            logger.warn(s"[Step 2.1.1] No password found for user_id=${userID}")
            false
          }
        case Some(userJsonOpt) =>
          for {
            salt <- IO(decodeField[String](userJsonOpt, "salt"))
            storedPassword <- IO(decodeField[String](userJsonOpt, "password_hash"))
            saltedPassword <- Utils.UserAuthenticationProcess.generateSaltedPassword(inputPassword, salt)
            result <- IO(saltedPassword == storedPassword)
            _ <- IO(logger.info(
            s"[Step 2.1.1] Password validation for user_id=${userID}: result=${result}"
            ))
          } yield result
      }
    } yield isMatch
  }

  /** Step 3: Build Successful LoginResponse */
  private def buildLoginSuccessResponse(userID: String)(using PlanContext): IO[LoginResponse] = {
    for {
      userInfo <- getUserInfo(userID)
      _ <- IO(logger.info(s"[Step 3.2] Successfully fetched user details for userID=${userID}"))
      _ <- IO(logger.info(s"[Step 3.3] Login successful for userID=${userID}"))
      token <- generateToken(userID)
      response <- IO(LoginResponse(status = "success", userInfo = Some(userInfo), token = Some(token)))
    } yield response
  }
}