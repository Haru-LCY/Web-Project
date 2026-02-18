package Impl


import Common.API.{PlanContext, Planner}
import Objects.UserService.{Address, AddressRegion}
import Utils.AddressManagementProcess.{getAddressesByUser, updateAddress}
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.generic.auto.*
import Utils.UserManagementProcess.ExtractUserID


case class UpdateContactAddressMessagePlanner(
                                               userToken: String,
                                               addressID: String,
                                               newDetail: Option[String],
                                               newRegion: Option[AddressRegion],
                                               override val planContext: PlanContext
                                             ) extends Planner[String] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 1: 验证用户身份并解析 userID
      _ <- IO(logger.info(s"开始验证用户身份，userToken=${userToken}"))
      userID <- ExtractUserID(userToken)

      // Step 2: 验证地址所有权
      _ <- IO(logger.info(s"开始验证地址关系，addressID=${addressID}，userID=${userID}"))
      addressOwned <- validateAddressOwnership(userID, addressID)

      // Step 3: 如果验证成功，则更新地址记录；否则，返回无权限信息
      result <- if (addressOwned) {
        updateAddress(addressID, newDetail, newRegion)
      } else {
        IO(logger.warn(s"地址(id: ${addressID})不属于用户(id: ${userID})，无权编辑")) >>
          IO.pure("无权编辑此地址")
      }
    } yield result
  }

  /**
   * 验证给定的 addressID 是否属于该 userID。
   * @param userID 用户ID
   * @param addressID 地址ID
   * @return IO[Boolean] 表示是否拥有该地址
   */
  private def validateAddressOwnership(userID: String, addressID: String)(using PlanContext): IO[Boolean] = {
    for {
      _ <- IO(logger.info(s"调用 getAddressesByUser(userID=${userID}) 获取用户的地址列表"))
      addresses <- getAddressesByUser(userID)
      _ <- IO(logger.info(s"用户 ${userID} 的地址列表: ${addresses.map(_.addressID)}"))
      isOwned = addresses.exists(_.addressID == addressID)
      _ <- IO(logger.info(s"地址 ${addressID} 属于用户 ${userID} 的验证结果: ${isOwned}"))
    } yield isOwned
  }

}