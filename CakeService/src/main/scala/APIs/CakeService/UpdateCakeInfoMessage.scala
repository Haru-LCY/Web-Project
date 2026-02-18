package APIs.CakeService

import Common.API.API
import Global.ServiceCenter.CakeServiceCode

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

/**
 * UpdateCakeInfoMessage
 * desc: 更新蛋糕的详细信息
 * @param userToken: String (用户身份的唯一标识符，用于验证权限)
 * @param productID: String (要更新的蛋糕产品ID)
 * @param newName: String (新的蛋糕名称，若不传则保持原名称不变)
 * @param newDescription: String (新的蛋糕描述，若不传则保持原描述不变)
 * @param newPrice: Double (新的蛋糕基础价格，若不传则保持原价格不变)
 * @return operationResult: String (表示操作结果的对象，包含操作状态等信息)
 */

case class UpdateCakeInfoMessage(
  userToken: String,
  productID: String,
  newName: Option[String] ,
  newDescription: Option[String] ,
  newPrice: Option[Double] ,
) extends API[String](CakeServiceCode)



case object UpdateCakeInfoMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UpdateCakeInfoMessage] = deriveEncoder
  private val circeDecoder: Decoder[UpdateCakeInfoMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UpdateCakeInfoMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UpdateCakeInfoMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UpdateCakeInfoMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given UpdateCakeInfoMessageEncoder: Encoder[UpdateCakeInfoMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given UpdateCakeInfoMessageDecoder: Decoder[UpdateCakeInfoMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

