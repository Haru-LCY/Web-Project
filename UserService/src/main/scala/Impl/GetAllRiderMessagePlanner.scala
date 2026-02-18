package Impl

import APIs.UserService.GetUserInfoMessage
import Objects.UserService.UserRole
import Common.API.{PlanContext, Planner}
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.generic.auto.*
import Objects.UserService.User
import Utils.UserManagementProcess.getAllRiders
/**
 * GetAllRiderMessagePlanner
 * desc: 一个用于获取所有骑手用户信息的 Planner。
 * 执行此操作的用户必须是商户 (Store)。
 * @param token 用于身份验证的用户令牌
 * @param planContext 执行计划的上下文
 */
case class GetAllRiderMessagePlanner(
                                       userToken: String,
                                       override val planContext: PlanContext
                                     ) extends Planner[List[User]] { // 此 Planner 的返回类型是用户列表

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[List[User]] = {
    for {
      // 步骤 1: 验证用户身份，必须是商户
      _ <- IO(logger.info(s"开始验证用户身份..."))
      requestingUser <- GetUserInfoMessage(userToken).send

      _ <- if (requestingUser.role != UserRole.Store) {
        IO(logger.error(s"身份验证失败: 用户 ${requestingUser.username} 不是商户，无权执行此操作。")) >>
          IO.raiseError(new IllegalStateException("权限不足，只有商户才能查看所有骑手信息。"))
      } else {
        IO(logger.info(s"商户身份验证通过: ${requestingUser.username}"))
      }

      // 步骤 2: 记录操作，准备获取骑手信息
      _ <- IO(logger.info("开始获取所有骑手的信息..."))

      // 步骤 3: 调用 getAllRiders 函数，并使用 .attempt 处理可能发生的异常
      ridersResult <- getAllRiders().attempt

      // 步骤 4: 根据执行结果进行处理
      finalResult <- ridersResult match {
        case Right(riderList) =>
          // 如果成功，记录成功信息并返回骑手列表
          IO(logger.info(s"成功获取了 ${riderList.length} 名骑手的信息。")) *> IO.pure(riderList)
        case Left(e) =>
          // 如果失败，记录错误并抛出异常
          val errorMsg = s"获取所有骑手信息时发生错误: ${e.getMessage}"
          IO(logger.error(errorMsg)) *> IO.raiseError(new Exception("获取骑手列表失败，请稍后重试。"))
      }

    } yield finalResult // 返回最终结果
  }
}

