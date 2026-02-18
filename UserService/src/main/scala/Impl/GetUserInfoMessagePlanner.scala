package Impl


import cats.effect.IO
import org.slf4j.LoggerFactory
import Utils.UserManagementProcess.getUserInfo
import Objects.UserService.User
import Common.API.{PlanContext, Planner}
import io.circe._
import io.circe.generic.auto._
import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}
import Utils.UserManagementProcess.ExtractUserID


case class GetUserInfoMessagePlanner(
    userToken: String,
    override val planContext: PlanContext
) extends Planner[User] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using planContext: PlanContext): IO[User] = {
    for {
      _ <- IO(logger.info(s"extract json from token${userToken}"))
      userID <- ExtractUserID(userToken)
      _ <- IO(logger.info(s"调用getUserInfo方法获取用户完整信息，userID=${userID}"))
      user <- getUserInfo(userID)
      _ <- IO(logger.info(s"成功获取用户完整信息, userID=${userID}, user=${user}"))
    } yield user
  }
}