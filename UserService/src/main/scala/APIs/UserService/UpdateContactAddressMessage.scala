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
 * UpdateContactAddressMessage
 * desc: 更新地址信息，用于处理买家修改地址的需求
 * @param userToken: String (用于验证用户身份的令牌)
 * @param addressID: String (需要更新的地址记录的ID)
 * @param newDetail: String (新地址详情)
 * @param newRegion: AddressRegion:1083 (新地址区域)
 * @return result: String (操作的结果状态信息)
 */

case class UpdateContactAddressMessage(
  userToken: String,
  addressID: String,
  newDetail: Option[String] = None,
  newRegion: Option[AddressRegion] = None
) extends API[String](UserServiceCode)



case object UpdateContactAddressMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UpdateContactAddressMessage] = deriveEncoder
  private val circeDecoder: Decoder[UpdateContactAddressMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UpdateContactAddressMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UpdateContactAddressMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UpdateContactAddressMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given updateContactAddressMessageEncoder: Encoder[UpdateContactAddressMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given updateContactAddressMessageDecoder: Decoder[UpdateContactAddressMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

