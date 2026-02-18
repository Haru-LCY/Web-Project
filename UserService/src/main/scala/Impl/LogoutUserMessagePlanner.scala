package Impl


import Common.API.{PlanContext, Planner}
import Common.DBAPI._
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe._
import io.circe.generic.auto._

case class LogoutUserMessagePlanner(
                                     userToken: String,
                                     override val planContext: PlanContext
                                   ) extends Planner[Unit] {
  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using planContext: PlanContext): IO[Unit] = {
    for {
      // Step 1: Validate the session token
      _ <- IO(logger.info(s"[Step 1.1] 验证会话令牌：${userToken} 合法性"))
      _ <- validateToken(userToken)
      _ <- IO(logger.info(s"[Step 2.1] 开始清除会话信息，登出用户 token [${userToken}]"))
      - <- clearSession(userToken)
    } yield IO.unit
  }

  private def validateToken(userToken: String)(using PlanContext): IO[Unit] = {
    for {
      _ <- IO(logger.info("[Step 1.2] 检查会话令牌格式的合法性"))
      _ <- if (userToken.isEmpty) {
        IO.raiseError(new IllegalArgumentException("Invalid session token format"))
      } else IO.unit

      _ <- IO(logger.info("[Step 1.3] 查询会话令牌对应的用户信息"))

      sqlQuery = s"""
         SELECT token
         FROM ${schemaName}.token_login_table
         WHERE token = ?
       """
      _ <- readDBString(sqlQuery, List(SqlParameter("String", userToken))).handleErrorWith(error => {
        val errorMessage = s"[Error] Token验证失败: ${userToken}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      })
    }yield IO.unit
  }

  private def clearSession(userToken: String)(using PlanContext): IO[Unit] = {
    for {
      _ <- IO(logger.info(s"[Step 2.2] 从数据库中清除用户[${userToken}]的会话信息"))
      deleteSessionSQL =
        s"""
           DELETE FROM ${schemaName}.token_login_table
           WHERE token = ?;
         """
      _ <- writeDB(deleteSessionSQL, List(SqlParameter("String", userToken)))
      _ <- IO(logger.info(s"[Step 2.3] 调用deleteUser方法清除用户[${userToken}]的其他相关链接信息"))
    } yield IO.unit
  }
}