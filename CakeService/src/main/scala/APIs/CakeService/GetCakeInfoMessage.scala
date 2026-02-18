package APIs.CakeService

import Common.API.API
import Global.ServiceCenter.CakeServiceCode
import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils

import scala.util.Try
import Objects.CakeService.Cake

/**
 * GetCakeInfoMessage
 * desc: 查询特定蛋糕或筛选一类蛋糕的详细信息
 * @param userToken: String (管理员令牌，用于身份验证)
 * @return List[Cake]
 */

case class GetCakeInfoMessage(
  userToken: String,
) extends API[List[Cake]](CakeServiceCode)



case object GetCakeInfoMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[GetCakeInfoMessage] = deriveEncoder
  private val circeDecoder: Decoder[GetCakeInfoMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[GetCakeInfoMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[GetCakeInfoMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[GetCakeInfoMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given getCakeInfoMessageEncoder: Encoder[GetCakeInfoMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given getCakeInfoMessageDecoder: Decoder[GetCakeInfoMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

