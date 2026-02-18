package Impl


import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Objects.CakeService.{Cake}
import Utils.CakeManagementProcess.{getAllCakes}
import cats.effect.IO
import org.slf4j.LoggerFactory
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import Objects.UserService.UserRole
import Utils.CakeManagementProcess


case class GetCakeInfoMessagePlanner(
                                     userToken: String,
                                     override val planContext: PlanContext
                                   ) extends Planner[List[Cake]] { // <-- 注意：泛型修改為 List[Cake]
  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

 
  override def plan(using pc: PlanContext): IO[List[Cake]] = { // <-- 注意：返回類型已修改
    for {
      _ <- IO(logger.info("步驟 1: 開始執行蛋糕資訊獲取計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份是否為【商戶】"))
      user <- GetUserInfoMessage(userToken).send // 獲取使用者資訊
      _ <- if (user.role != UserRole.Store) {
        IO.raiseError(new IllegalArgumentException(s"權限不足：您的身份是 ${user.role}，不是商戶"))
      } else {
        IO(logger.info("身份驗證成功，使用者是商戶"))
      }

      _ <- IO(logger.info("步驟 2: 開始獲取所有蛋糕列表"))
      cakes <- CakeManagementProcess.getAllCakes.handleErrorWith { error =>
        val errorMessage = s"查詢所有蛋糕列表時發生錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      _ <- IO(logger.info(s"步驟 2.1: 成功獲取蛋糕列表，共 ${cakes.size} 條記錄"))

    } yield cakes // <-- 直接返回 List[Cake] 型別的 cakes
  }
}