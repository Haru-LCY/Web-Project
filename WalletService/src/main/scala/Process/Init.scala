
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
            /** 钱包表
       * user_id: 用户的唯一ID
       * balance: 钱包余额
       * transactions: 交易列表
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."wallet_table" (
            user_id VARCHAR NOT NULL PRIMARY KEY,
            balance DOUBLE PRECISION NOT NULL
        );
         
        """,
        List()
      )
      
      /** 交易表
       * transaction_id: 交易的唯一ID
       * user_id: 用户的唯一ID
       * order_id: 订单的ID (可选)
       * amount: 交易金额
       * transaction_type: 交易类型
       * timestamp: 时间戳
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."transaction_table" (
            transaction_id VARCHAR NOT NULL PRIMARY KEY,
            user_id VARCHAR NOT NULL,
            order_id VARCHAR,
            amount DOUBLE PRECISION NOT NULL,
            transaction_type VARCHAR NOT NULL,
            timestamp TIMESTAMP NOT NULL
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
    