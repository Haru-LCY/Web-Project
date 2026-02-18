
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
            /** 订单表
       * order_id: 订单的唯一ID
       * buyer_id: 买家的唯一ID
       * items: 商品清单
       * address: 配送地址
       * delivery_fee: 配送费
       * total_price: 总金额
       * rider_id: 骑手的唯一ID
       * status: 订单状态
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."order_table" (
            order_id VARCHAR NOT NULL PRIMARY KEY,
            buyer_id TEXT NOT NULL,
            items JSONB NOT NULL,
            address JSONB NOT NULL,
            delivery_fee DOUBLE PRECISION NOT NULL,
            total_price DOUBLE PRECISION NOT NULL,
            rider_id TEXT,
            status TEXT NOT NULL
        );
         
        """,
        List()
      )


      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."aftersales_table" (
            aftersales_id VARCHAR NOT NULL PRIMARY KEY,
            order_id VARCHAR NOT NULL,
            buyer_id TEXT NOT NULL,
            buyer_feedback TEXT,
            seller_feedback TEXT,
            status TEXT NOT NULL
        );
        """,
        List()
      )
//      _ <- Tickers.runTicker.start
    } yield ()



    program.handleErrorWith(err => IO {
      println("[Error] Process.Init.init 失败, 请检查 db-manager 是否启动及端口问题")
      err.printStackTrace()
    })
  }
}
    