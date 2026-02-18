package APIs.CakeService

import Common.API.API
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import Global.ServiceCenter.CakeServiceCode
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.{Decoder, Encoder, Json}
import scala.util.Try

/**
 * UpdateInventoryMessage
 * 获取用户对应的购物车
 * @param userToken: String (Token)
 * @param productID: String (蛋糕ID)
 * @param newInventory: Int (新改的库存)
 * @return response: String (返回操作相应信息。)
 */

case class UpdateInventoryMessage(
                           userToken: String,
                           productID: String,
                           newInventory: Int,
                         ) extends API[String](CakeServiceCode)

case object UpdateInventoryMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UpdateInventoryMessage] = deriveEncoder
  private val circeDecoder: Decoder[UpdateInventoryMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UpdateInventoryMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UpdateInventoryMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UpdateInventoryMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given UpdateInventoryMessageEncoder: Encoder[UpdateInventoryMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given UpdateInventoryMessageDecoder: Decoder[UpdateInventoryMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

