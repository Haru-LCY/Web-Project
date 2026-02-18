package Objects.WalletService

import com.fasterxml.jackson.databind.annotation.{JsonDeserialize, JsonSerialize}
import com.fasterxml.jackson.core.{JsonGenerator, JsonParser}
import com.fasterxml.jackson.databind.{DeserializationContext, JsonDeserializer, JsonSerializer, SerializerProvider}
import io.circe.{Decoder, Encoder}

@JsonSerialize(`using` = classOf[TransactionTypeSerializer])
@JsonDeserialize(`using` = classOf[TransactionTypeDeserializer])
enum TransactionType(val desc: String):

  override def toString: String = this.desc

  case TopUp extends TransactionType("充值") // 充值
  case Payment extends TransactionType("下单支付") // 下单支付
  case Refund extends TransactionType("退款") // 退款
  case Withdraw extends TransactionType("提现") // 提现
  case AdminAdjustment extends TransactionType("管理员调整") // 管理员调整
  case DeliveryFeePayout extends TransactionType("向骑手支付配送费") // 向骑手支付配送费
  case Penalty extends TransactionType("违约扣款") // 违约扣款


object TransactionType:
  given encode: Encoder[TransactionType] = Encoder.encodeString.contramap[TransactionType](toString)

  given decode: Decoder[TransactionType] = Decoder.decodeString.emap(fromStringEither)

  def fromString(s: String):TransactionType  = s match
    case "充值" => TopUp
    case "下单支付" => Payment
    case "退款" => Refund
    case "提现" => Withdraw
    case "管理员调整" => AdminAdjustment
    case "向骑手支付配送费" => DeliveryFeePayout
    case "违约扣款" => Penalty
    case _ => throw Exception(s"Unknown TransactionType: $s")

  def fromStringEither(s: String):Either[String, TransactionType]  = s match
    case "充值" => Right(TopUp)
    case "下单支付" => Right(Payment)
    case "退款" => Right(Refund)
    case "提现" => Right(Withdraw)
    case "管理员调整" => Right(AdminAdjustment)
    case "向骑手支付配送费" => Right(DeliveryFeePayout)
    case "违约扣款" => Right(Penalty)
    case _ => Left(s"Unknown TransactionType: $s")

  def toString(t: TransactionType): String = t match
    case TopUp => "充值"
    case Payment => "下单支付"
    case Refund => "退款"
    case Withdraw => "提现"
    case AdminAdjustment => "管理员调整"
    case DeliveryFeePayout => "向骑手支付配送费"
    case Penalty => "违约扣款"


// Jackson 序列化器
class TransactionTypeSerializer extends JsonSerializer[TransactionType] {
  override def serialize(value: TransactionType, gen: JsonGenerator, serializers: SerializerProvider): Unit = {
    gen.writeString(TransactionType.toString(value)) // 直接写出字符串
  }
}

// Jackson 反序列化器
class TransactionTypeDeserializer extends JsonDeserializer[TransactionType] {
  override def deserialize(p: JsonParser, ctxt: DeserializationContext): TransactionType = {
    TransactionType.fromString(p.getText)
  }
}
