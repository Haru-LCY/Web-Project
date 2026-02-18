package Objects.OrderService

import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.parser.*
import io.circe.syntax.*
import io.circe.{Decoder, Encoder, Json}
import org.joda.time.DateTime

import java.util.UUID
import scala.util.Try


/**
 * AfterSalesResponse
 * desc: 订单的响应对象，包含订单产品ID
 * @param orderID: String (订单的唯一产品ID)
 */

case class AfterSalesResponse(
                               aftersales_id: String,
                               order_id: String,
                               buyer_id : String,
                               buyer_feedback:String,
                               seller_feedback: Option[String],
                               status: AfterSalesStatus,
                             ) {
  //process class code 预留标志位，不要删除
}



case object AfterSalesResponse{


  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AfterSalesResponse] = deriveEncoder
  private val circeDecoder: Decoder[AfterSalesResponse] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AfterSalesResponse] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AfterSalesResponse] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AfterSalesResponse]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given cakeResponseEncoder: Encoder[AfterSalesResponse] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given cakeResponseDecoder: Decoder[AfterSalesResponse] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }



  //process object code 预留标志位，不要删除


}

