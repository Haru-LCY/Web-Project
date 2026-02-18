package Impl


import Utils.UserManagementProcess.{ExtractUserID, getUserInfo, updateUser}
import Common.API.{PlanContext, Planner}
import io.circe.*
import io.circe.generic.auto.*
import cats.effect.IO
import org.slf4j.LoggerFactory

case class UpdateUserInfoMessagePlanner(
                                         userToken: String,
                                         newUsername: Option[String],
                                         newPhoneNumber: Option[String],
                                         override val planContext: PlanContext
                                       ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 1: Validate userToken and extract userID
      _ <- IO(logger.info("[Step 1] 验证用户身份，并从userToken中解析出userID"))
      userID <- ExtractUserID(userToken)

      // Step 2: Update user information
      _ <- IO(logger.info("[Step 2] 调用updateUser方法更新用户信息"))
      updateResult <- updateUser(
        userID = userID,
        newUsername = newUsername,
        newPhoneNumber = newPhoneNumber,
        newAvatar = None,
      )

      // Step 3: Return the update result
      _ <- IO(logger.info(s"[Step 3] 更新用户信息操作完成，结果: ${updateResult}"))
    } yield updateResult
  }

}