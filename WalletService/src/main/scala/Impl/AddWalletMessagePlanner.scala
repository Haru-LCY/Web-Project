package Impl


import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Utils.WalletManagementProcess.createWallet
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import org.joda.time.DateTime
import cats.implicits.*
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
import Objects.WalletService.WalletResponse

case class AddWalletMessagePlanner(
                                   userID: String,
                                   override val planContext: PlanContext
                                 ) extends Planner[WalletResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[WalletResponse] = {
    for {
      // 将用户ID传入 createWallet
      _ <- IO(logger.info("插入钱包信息到数据库"))
      userID <- createWallet(userID, 0.0)

      // --- 修改结束 ---

      _ <- IO(logger.info(s"钱包创建成功，userID: ${userID}"))
    } yield WalletResponse(userID)
  }
}