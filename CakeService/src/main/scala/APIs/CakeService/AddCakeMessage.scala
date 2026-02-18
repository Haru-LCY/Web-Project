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
 * AddCakeMessage
 * desc: 上架蛋糕商品并返回生成的产品ID。
 * @param userToken: String (Token)
 * @param name: String (蛋糕名称。)
 * @param description: String (蛋糕描述。)
 * @param price: Double (蛋糕基础价格。)
 * @return productID: String (上架成功后返回的产品ID。)
 */

case class AddCakeMessage(
  userToken: String,
  name: String,
  description: String,
  price: Double,
  //images: List[String]
) extends API[String](CakeServiceCode)



case object AddCakeMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AddCakeMessage] = deriveEncoder
  private val circeDecoder: Decoder[AddCakeMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AddCakeMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AddCakeMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AddCakeMessage]() {})) } 
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given addCakeMessageEncoder: Encoder[AddCakeMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given addCakeMessageDecoder: Decoder[AddCakeMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

