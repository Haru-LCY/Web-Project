package Objects.OrderService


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

import Objects.CakeService.Cake
import Objects.UserService.Address
import Objects.OrderService.OrderStatus

/**
 * Order
 * desc: 订单信息，包括订单的ID、买家的ID、商品清单、配送地址、总金额、骑手的ID
 * @param orderID: String (订单的唯一标识符)
 * @param buyerID: String (买家的ID)
 * @param items: List[(cakeID, name, price, quantity)] (商品清单)
 * @param address: Address (配送地址)
 * @param deliveryFee: Double (配送费)
 * @param totalPrice: Double (总金额)
 * @param riderID: String (骑手的ID)
 * @param status: OrderStatus (订单的状态)
 */

case class Order(
                 orderID: String,
                 buyerID: String,
                 items: List[OrderItem],
                 address: Address,
                 deliveryFee: Double,
                 totalPrice: Double,
                 riderID: Option[String],
                 status: OrderStatus
               ){

  //process class code 预留标志位，不要删除


}


case object Order{


  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[Order] = deriveEncoder
  private val circeDecoder: Decoder[Order] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[Order] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[Order] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[Order]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given userEncoder: Encoder[Order] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given userDecoder: Decoder[Order] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }



  //process object code 预留标志位，不要删除


}

