
package Process

import Common.API.{API, PlanContext, TraceID}
import Common.DBAPI.{initSchema, writeDB}
import Common.ServiceUtils.schemaName
import Global.ServerConfig
import cats.effect.IO
import io.circe.generic.auto.*
import java.util.UUID
import Global.DBConfig
import Process.ProcessUtils.server2DB
import Global.GlobalVariables

object Init {
  def init(config: ServerConfig): IO[Unit] = {
    given PlanContext = PlanContext(traceID = TraceID(UUID.randomUUID().toString), 0)
    given DBConfig = server2DB(config)

    val program: IO[Unit] = for {
      _ <- IO(GlobalVariables.isTest=config.isTest)
      _ <- API.init(config.maximumClientConnection)
      _ <- Common.DBAPI.SwitchDataSourceMessage(projectName = Global.ServiceCenter.projectName).send
      _ <- initSchema(schemaName)
            /** 购物车界面
             * add_id 加入购物车的行为的id
       * user_id: 用户id
       * cake_id: 产品的唯一ID
       * number: 加入购物车的数量
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."cart_table" (
            add_id VARCHAR NOT NULL PRIMARY KEY,
            user_id VARCHAR NOT NULL,
            cake_id TEXT NOT NULL,
            number INT NOT NULL DEFAULT 1
        );
         
        """,
        List()
      )
      /** 蛋糕表，包含蛋糕的基本信息
       * product_id: 蛋糕的唯一ID
       * name: 蛋糕名称
       * category: 蛋糕分类（MadeToOrder/ReadyToSell）
       * description: 蛋糕描述
       * base_price: 蛋糕基础价格
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."cake_table" (
            cake_id VARCHAR NOT NULL PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            price TEXT NOT NULL,
            inventory INT NOT NULL DEFAULT 0
        );

        """,
        List()
      )
     
      /** 蛋糕图片表，包含每个产品的图片信息
       * image_id: 图片的唯一ID
       * product_id: 产品的唯一ID
       * image_url: 图片URL路径
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."cake_image_table" (
            image_id VARCHAR NOT NULL PRIMARY KEY,
            product_id TEXT NOT NULL,
            image_url TEXT NOT NULL
        );
         
        """,
        List()
      )
    } yield ()

    program.handleErrorWith(err => IO {
      println("[Error] Process.Init.init 失败, 请检查 db-manager 是否启动及端口问题")
      err.printStackTrace()
    })
  }
}
    