package Impl


import APIs.WalletService.AddWalletMessage
import Objects.UserService.UserRole
import Utils.UserManagementProcess.createUser
import Common.API.{PlanContext, Planner}
import Utils.UserManagementProcess.getUserInfo
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.generic.auto.*
import APIs.UserService.GetUserInfoMessage

case class MRegisterUserMessagePlanner(token: String,
                                       username: String,
                                       password: String,
                                       phoneNumber: String,
                                       role: UserRole,
                                       override val planContext: PlanContext
                                     ) extends Planner[String] {
  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 0: check the identity.
      _ <- IO(logger.info(s"check the identity of ${token}"))

      user <- GetUserInfoMessage(token).send
      _ <- if(user.role != UserRole.Store) {
        IO(logger.error(s"商户身份验证失败: adminToken=${token}")) >>
          IO.raiseError(new IllegalStateException("商户身份验证失败"))
      } else IO(logger.info("商户身份验证通过"))

      // Step 1: Log the initiation of the registration process
      _ <- IO(logger.info(s"开始为用户名 ${username} 注册新用户"))

      // Step 2: Attempt to create a new user and handle the result
      userID <- registerNewUser(username, password, phoneNumber, role)

      // Step 3: Create a wallet for the new user
      _ <- IO(logger.info(s"为新用户 ${userID} 创建钱包"))
      _ <- createWalletForUser(userID)

      // Step 4: Log the result and return the userID
      _ <- IO(logger.info(s"用户 ${username} 注册成功并创建钱包, 返回的用户ID: ${userID}"))
    } yield userID
  }

  private def registerNewUser(username: String, password: String, phoneNumber: String, role: UserRole)(using PlanContext): IO[String] = {
    // Attempt to create the user and return userID or handle errors
    for {
      result <- createUser(username, password, Some(role), phoneNumber).attempt
      userID <- result match {
        case Right(id) =>
          IO(logger.info(s"用户创建成功: userID=${id}")) *> IO.pure(id)
        case Left(e) =>
          val errorMsg = s"注册用户失败，错误信息: ${e.getMessage}"
          IO(logger.error(errorMsg)) *> IO.raiseError(new Exception("注册失败，请检查用户名是否已存在或参数是否正确。"))
      }
    } yield userID
  }

  private def createWalletForUser(userID: String)(using PlanContext): IO[Unit] = {
    for {
      // Step 1: Create wallet using AddWalletMessage with userID
      _ <- IO(logger.info(s"调用AddWalletMessage为用户 ${userID} 创建钱包"))
      walletResult <- AddWalletMessage(userID).send.attempt
      
      // Step 2: Handle wallet creation result
      _ <- walletResult match {
        case Right(walletResponse) =>
          IO(logger.info(s"钱包创建成功: 用户ID=${walletResponse.userID}"))
        case Left(e) =>
          val errorMsg = s"钱包创建失败，错误信息: ${e.getMessage}"
          IO(logger.error(errorMsg)) *> IO.raiseError(new Exception("钱包创建失败，但用户已注册成功"))
      }
    } yield ()
  }
}