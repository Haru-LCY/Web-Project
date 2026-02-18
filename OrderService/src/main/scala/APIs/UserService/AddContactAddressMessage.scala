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
import Objects.UserService.AddressRegion

/**
 * AddContactAddressMessage
 * desc: 新增地址信息，用于处理买家添加地址的需求
 * @param userToken: String (用户身份验证令牌，用于确认用户身份)
 * @param detail: String (地址的详细信息)
 * @param region: AddressRegion:1083 (地址所属的区域)
 * @return result: String (新增地址的操作结果，成功或失败状态)
 */

case class AddContactAddressMessage(
  userToken: String,
  detail: String,
  region: AddressRegion
) extends API[String](UserServiceCode)



case object AddContactAddressMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AddContactAddressMessage] = deriveEncoder
  private val circeDecoder: Decoder[AddContactAddressMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AddContactAddressMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AddContactAddressMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AddContactAddressMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given addContactAddressMessageEncoder: Encoder[AddContactAddressMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given addContactAddressMessageDecoder: Decoder[AddContactAddressMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

