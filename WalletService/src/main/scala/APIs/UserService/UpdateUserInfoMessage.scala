package APIs.UserService

import Common.API.API
import Global.ServiceCenter.UserServiceCode

import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.syntax.*
import io.circe.parser.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils

import scala.util.Try

import org.joda.time.DateTime
import java.util.UUID
import Objects.UserService.UserRole

/**
 * UpdateUserInfoMessage
 * desc: 用户传入userToken和新信息更新部分字段
 * @param userToken: String (用户身份令牌，用于验证和解析userID)
 * @param newUsername: String (新的用户名，如果需要更新)
 * @param newPassword: String (新的密码，如果需要更新)
 * @param newPhoneNumber: String (新的手机号，如果需要更新)
 * @param newRole: UserRole:1003 (新的用户角色，如果需要更新)
 * @return result: String (返回操作结果状态，更新成功或失败提示)
 */

case class UpdateUserInfoMessage(
  userToken: String,
  newUsername: Option[String] = None,
  newPassword: Option[String] = None,
  newPhoneNumber: Option[String] = None,
  newRole: Option[UserRole] = None
) extends API[String](UserServiceCode)



case object UpdateUserInfoMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UpdateUserInfoMessage] = deriveEncoder
  private val circeDecoder: Decoder[UpdateUserInfoMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UpdateUserInfoMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UpdateUserInfoMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UpdateUserInfoMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given updateUserInfoMessageEncoder: Encoder[UpdateUserInfoMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given updateUserInfoMessageDecoder: Decoder[UpdateUserInfoMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

