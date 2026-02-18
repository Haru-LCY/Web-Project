
package Process

import APIs.WalletService.AddWalletMessage
import Common.API.{API, PlanContext, TraceID}
import Common.DBAPI.{initSchema, writeDB}
import Common.ServiceUtils.schemaName
import Global.ServerConfig
import cats.effect.{IO, Resource}
import io.circe.generic.auto.*

import java.util.UUID
import Global.DBConfig
import Process.ProcessUtils.server2DB
import Global.GlobalVariables
import Objects.UserService.UserRole
import Utils.UserManagementProcess.{createUser, createWallet}
import io.minio.MinioClient
import Process.MinioService.testConnection
import Process.Server.logger
object Init {
  def init(config: ServerConfig): IO[Unit] = {
    given PlanContext = PlanContext(traceID = TraceID(UUID.randomUUID().toString), 0)
    given DBConfig = server2DB(config)

    val program: IO[Unit] = for {
      _ <- IO(GlobalVariables.isTest=config.isTest)
      _ <- API.init(config.maximumClientConnection)
      _ <- Common.DBAPI.SwitchDataSourceMessage(projectName = Global.ServiceCenter.projectName).send
      _ <- initSchema(schemaName)
      /** 用户表，包含用户的基本信息
       * user_id: 用户的唯一ID，主键，自动增长
       * username: 用户名
       * phone_number: 手机号
       * role: 用户角色（Buyer/Rider/Store）
       * avatar_id: 用户头像默认地址
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."user_table" (
            user_id VARCHAR NOT NULL PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            phone_number TEXT NOT NULL,
            role TEXT NOT NULL,
            avatar_id TEXT DEFAULT 'default.jpeg'
        );
         
        """,
        List()
      )
      /** 骑手表，包含骑手的基本信息
       * rider_id: 骑手的唯一ID
       * user_id: 用户ID
       * real_name: 骑手真实姓名
       * phone: 骑手电话
       * order_status: 接单状态（True/False）
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."rider_table" (
            rider_id VARCHAR NOT NULL PRIMARY KEY,
            user_id TEXT NOT NULL,
            real_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            order_status BOOLEAN NOT NULL DEFAULT false
        );
         
        """,
        List()
      )
      /** 买家表，包含买家基本信息
       * buyer_id: 买家的唯一ID
       * user_id: 用户ID
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."buyer_table" (
            buyer_id VARCHAR NOT NULL PRIMARY KEY,
            user_id TEXT NOT NULL
        );
         
        """,
        List()
      )
      /** 地址表，包含用户的地址信息
       * address_id: 地址表的唯一ID
       * user_id: 用户ID
       * detail: 地址详情
       * region: 地址分区
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."address_table" (
            address_id VARCHAR NOT NULL PRIMARY KEY,
            user_id TEXT NOT NULL,
            detail TEXT NOT NULL,
            region TEXT NOT NULL
        );
         
        """,
        List()
      )
      /** 用户密码表，包含骑手的基本信息
       * user_id: 用户ID
       * password_hash: 加盐密码
       * salt: 盐
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."user_password_table" (
            user_id VARCHAR NOT NULL PRIMARY KEY,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL
        );

        """,
        List()
      )

      /** 登录Token表，用于存储用户登录相关的Token信息
       * token: 登录Token，作为主键
       * user_id: 用户ID
       * issued_at: Token生成时间
       * expires_at: Token过期时间
       */
      _ <- writeDB(
        s"""
        CREATE TABLE IF NOT EXISTS "${schemaName}"."login_token_table" (
            token VARCHAR NOT NULL PRIMARY KEY,
            user_id TEXT NOT NULL,
            issued_at TIMESTAMP NOT NULL,
            expires_at TIMESTAMP NOT NULL
        );

        """,
        List()
      )
      result <- createUser("root", "root", Some(UserRole.Store), "12345678").attempt
      _ <- result match {
        case Right(userID) =>
          createWallet(userID, balance = 0.0) // 或者你想要的初始余额
        case Left(e) =>
          IO(logger.error(s"创建root用户失败: ${e.getMessage}")) *> IO.unit
      }



      _ <- testConnection()
    } yield ()

    program.handleErrorWith(err => IO {
      println("[Error] Process.Init.init 失败, 请检查 db-manager 是否启动及端口问题")
      err.printStackTrace()
    })
  }
}
    