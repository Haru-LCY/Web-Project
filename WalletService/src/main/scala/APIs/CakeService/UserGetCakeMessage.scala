package APIs.CakeService

import Common.API.API
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import Global.ServiceCenter.CakeServiceCode
import Objects.CakeService.Cake
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.{Decoder, Encoder, Json}
import scala.util.Try

/**
 * UserUserGetCakeInfoMessage
 * desc: 查询特定蛋糕或筛选一类蛋糕的详细信息
 * @param userToken: String (管理员令牌，用于身份验证)
 * @return List[Cake] (返回的蛋糕列表，包含符合条件的蛋糕信息)
 */

case class UserGetCakeMessage(
  userToken: String,
) extends API[List[Cake]](CakeServiceCode)



case object UserGetCakeMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UserGetCakeMessage] = deriveEncoder
  private val circeDecoder: Decoder[UserGetCakeMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UserGetCakeMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UserGetCakeMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UserGetCakeMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given UserUserGetCakeInfoMessageEncoder: Encoder[UserGetCakeMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given UserUserGetCakeInfoMessageDecoder: Decoder[UserGetCakeMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

