package Impl


// API类定义 (实现获取用户所有地址)
import Common.API.{PlanContext, Planner}
import Utils.UserManagementProcess.ExtractUserID
import Utils.AddressManagementProcess.getAddressesByUser
import Objects.UserService.{Address, AddressRegion, User}
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe._

case class GetContactAddressesMessagePlanner(
  userToken: String,
  override val planContext: PlanContext
) extends Planner[List[Address]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[List[Address]] = {
    for {
      // 验证用户认证令牌并获取用户ID
      userID <- ExtractUserID(userToken)
      // 使用用户ID查询用户地址
      addresses <- fetchUserAddresses(userID)
    } yield addresses
  }


  // 查询用户地址信息逻辑
  private def fetchUserAddresses(userID: String)(using PlanContext): IO[List[Address]] = {
    for {
      _ <- IO(logger.info(s"[Step 2] 开始根据userID=${userID}查询用户地址信息"))
      addresses <- getAddressesByUser(userID).handleErrorWith { error =>
        val errorMessage = s"[Error] 查询用户地址失败，userID=${userID}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      _ <- IO(logger.info(s"[Step 2.1] 成功获取用户地址列表，记录条数: ${addresses.size}"))
    } yield addresses
  }
}