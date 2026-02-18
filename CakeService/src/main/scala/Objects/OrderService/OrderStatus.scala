package Objects.OrderService

import com.fasterxml.jackson.databind.annotation.{JsonDeserialize, JsonSerialize}
import com.fasterxml.jackson.core.{JsonGenerator, JsonParser}
import com.fasterxml.jackson.databind.{DeserializationContext, JsonDeserializer, JsonSerializer, SerializerProvider}
import io.circe.{Decoder, Encoder}

@JsonSerialize(`using` = classOf[OrderStatusSerializer])
@JsonDeserialize(`using` = classOf[OrderStatusDeserializer])
enum OrderStatus(val desc: String):

  override def toString: String = this.desc

  case PendingPayment extends OrderStatus("待支付") // 待支付
  case Paid extends OrderStatus("已支付") // 已支付
  case PendingDelivery extends OrderStatus("等待配送") // 等待配送
  case Delivering extends OrderStatus("配送中") // 配送中
  case Delivered extends OrderStatus("已送达") // 已送达
  case Completed extends OrderStatus("已完成") // 已完成
  case AfterSales extends OrderStatus("售后中")


object OrderStatus:
  given encode: Encoder[OrderStatus] = Encoder.encodeString.contramap[OrderStatus](toString)

  given decode: Decoder[OrderStatus] = Decoder.decodeString.emap(fromStringEither)

  def fromString(s: String):OrderStatus  = s match
    case "待支付" => PendingPayment
    case "已支付" => Paid
    case "等待配送" => PendingDelivery
    case "配送中" => Delivering
    case "已送达" => Delivered
    case "已完成" => Completed
    case "售后中" => AfterSales
    case _ => throw Exception(s"Unknown UserRole: $s")

  def fromStringEither(s: String):Either[String, OrderStatus]  = s match
    case "待支付" => Right(PendingPayment)
    case "已支付" => Right(Paid)
    case "等待配送" => Right(PendingDelivery)
    case "配送中" => Right(Delivering)
    case "已送达" => Right(Delivered)
    case "已完成" => Right(Completed)
    case "售后中" => Right(AfterSales)
    case _ => Left(s"Unknown UserRole: $s")

  def toString(t: OrderStatus): String = t match
    case PendingPayment => "待支付"
    case Paid => "已支付"
    case PendingDelivery => "等待配送"
    case Delivering => "配送中"
    case Delivered => "已送达"
    case Completed => "已完成"
    case AfterSales => ""


// Jackson 序列化器
class OrderStatusSerializer extends JsonSerializer[OrderStatus] {
  override def serialize(value: OrderStatus, gen: JsonGenerator, serializers: SerializerProvider): Unit = {
    gen.writeString(OrderStatus.toString(value)) // 直接写出字符串
  }
}

// Jackson 反序列化器
class OrderStatusDeserializer extends JsonDeserializer[OrderStatus] {
  override def deserialize(p: JsonParser, ctxt: DeserializationContext): OrderStatus = {
    OrderStatus.fromString(p.getText)
  }
}

