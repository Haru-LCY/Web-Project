package APIs.UserService

import Common.API.API
import Global.ServiceCenter.UserServiceCode
import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.syntax.*
import io.circe.parser.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils
import Objects.UserService.UserRole

import scala.util.Try
import org.joda.time.DateTime

import java.util.UUID


/**
 * MRegisterUserMessage
 * desc: 用户通过自定义用户名和密码注册
 * @param token: String (注册用户的 token, 判断是不是商户)
 * @param username: String (用户的用户名，用来注册账户)
 * @param password: String (用户的密码，用来注册账户)
 * @return userID: String (用户的唯一标识，表示注册成功后创建的用户ID)
 */

case class MRegisterUserMessage(
                                token: String,
                                role: UserRole,
                                phoneNumber: String,
                                username: String,
                                password: String
                              ) extends API[String](UserServiceCode)


case object MRegisterUserMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[MRegisterUserMessage] = deriveEncoder
  private val circeDecoder: Decoder[MRegisterUserMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[MRegisterUserMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[MRegisterUserMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[MRegisterUserMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given registerUserMessageEncoder: Encoder[MRegisterUserMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given registerUserMessageDecoder: Decoder[MRegisterUserMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

