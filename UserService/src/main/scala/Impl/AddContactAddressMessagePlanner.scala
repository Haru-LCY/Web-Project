package Impl


import Objects.UserService.AddressRegion
import Utils.AddressManagementProcess.addAddress
import Utils.UserManagementProcess.ExtractUserID
import Common.API.{PlanContext, Planner}
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe._
import io.circe.generic.auto._

case class AddContactAddressMessagePlanner(
  userToken: String,
  detail: String,
  region: AddressRegion,
  override val planContext: PlanContext
) extends Planner[String] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  // 主计划函数
  override def plan(using planContext: PlanContext): IO[String] = {
    for {
      // Step 1: 验证用户身份并解析用户ID
      _ <- IO(logger.info(s"开始解析用户身份信息，userToken: ${userToken}"))
      userID <- ExtractUserID(userToken)

      // Step 2: 调用 addAddress 方法新增地址记录
      _ <- IO(logger.info(s"调用 addAddress 方法插入用户 ${userID} 的地址信息"))
      result <- addAddress(userID, detail, region)
      _ <- IO(logger.info(s"addAddress 调用成功，返回结果: ${result}"))

    } yield result
  }
}