package Objects.OrderService

import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import Objects.CakeService.Cake
import Objects.OrderService.OrderStatus
import Objects.UserService.{Address, UserRole}
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.parser.*
import io.circe.syntax.*
import io.circe.{Decoder, Encoder, Json}
import org.joda.time.DateTime

import java.util.UUID
import scala.util.Try

import io.circe.{Decoder, Encoder, HCursor, Json} // 確保導入這些

// OrderItem case class 保持不變
case class OrderItem(
                      productID: String,
                      name: String,
                      price: Double,
                      number : Int
                    ){
  //process class code 预留标志位，不要删除
}


case object OrderItem {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

   private val arrayDecoder: Decoder[OrderItem] =
    Decoder.decodeTuple4[String, String, Double, Int].emap {
      case (id, name, price, num) =>
        Right(OrderItem(id, name, price, num))
    }
  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[OrderItem] = deriveEncoder
  private val circeDecoder: Decoder[OrderItem] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[OrderItem] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[OrderItem] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[OrderItem]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given OrderItemEncoder: Encoder[OrderItem] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  implicit val OrderIteDecoder: Decoder[OrderItem] = Decoder.instance { cursor =>
    arrayDecoder.tryDecode(cursor)
      .orElse(circeDecoder.tryDecode(cursor))
      .orElse(jacksonDecoder.tryDecode(cursor))
  }
//  given OrderItemDecoder: Decoder[OrderItem] = Decoder.instance { cursor =>
//    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
//  }


  //process object code 预留标志位，不要删除
}
