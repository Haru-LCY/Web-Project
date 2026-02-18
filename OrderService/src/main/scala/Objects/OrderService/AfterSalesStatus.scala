package Objects.OrderService

// 建议的包路径

import com.fasterxml.jackson.core.{JsonGenerator, JsonParser}
import com.fasterxml.jackson.databind.{DeserializationContext, JsonDeserializer, JsonSerializer, SerializerProvider}
import com.fasterxml.jackson.databind.annotation.{JsonDeserialize, JsonSerialize}
import io.circe.{Decoder, Encoder}

/**
 * 售后状态枚举
 * @param desc 状态的文字描述
 */

@JsonSerialize(`using` = classOf[AfterSalesStatusSerializer])
@JsonDeserialize(`using` = classOf[AfterSalesStatusDeserializer])
enum AfterSalesStatus(val desc: String):

  override def toString: String = this.desc

  case Pending extends AfterSalesStatus("售后中")      // 售后处理中
  case Rejected extends AfterSalesStatus("售后驳回")    // 售后申请被驳回
  case Completed extends AfterSalesStatus("售后已完成")  // 售后流程已完成

object AfterSalesStatus:
  // Circe 编码器: 将枚举转换为其字符串描述
  given encode: Encoder[AfterSalesStatus] = Encoder.encodeString.contramap[AfterSalesStatus](toString)

  // Circe 解码器: 从字符串安全地解析为枚举
  given decode: Decoder[AfterSalesStatus] = Decoder.decodeString.emap(fromStringEither)

  /**
   * 从字符串转换为 AfterSalesStatus 枚举，失败则抛出异常
   * @param s 状态的文字描述
   * @return 对应的 AfterSalesStatus 枚举
   */
  def fromString(s: String): AfterSalesStatus = s match
    case "售后中"      => Pending
    case "售后驳回"    => Rejected
    case "售后已完成"  => Completed
    case _          => throw new IllegalArgumentException(s"Unknown AfterSalesStatus: $s")

  /**
   * 从字符串转换为 AfterSalesStatus 枚举，返回 Either 类型以处理错误
   * @param s 状态的文字描述
   * @return Either[String, AfterSalesStatus]
   */
  def fromStringEither(s: String): Either[String, AfterSalesStatus] = s match
    case "售后中"      => Right(Pending)
    case "售后驳回"    => Right(Rejected)
    case "售后已完成"  => Right(Completed)
    case _          => Left(s"Unknown AfterSalesStatus: $s")

  /**
   * 将 AfterSalesStatus 枚举转换为其字符串描述
   * @param t AfterSalesStatus 枚举实例
   * @return 状态的文字描述
   */
  def toString(t: AfterSalesStatus): String = t.desc

// Jackson 序列化器
class AfterSalesStatusSerializer extends JsonSerializer[AfterSalesStatus] {
  override def serialize(value: AfterSalesStatus, gen: JsonGenerator, serializers: SerializerProvider): Unit = {
    // 调用伴生对象中的 toString 方法，写入字符串
    gen.writeString(AfterSalesStatus.toString(value))
  }
}

// Jackson 反序列化器
class AfterSalesStatusDeserializer extends JsonDeserializer[AfterSalesStatus] {
  override def deserialize(p: JsonParser, ctxt: DeserializationContext): AfterSalesStatus = {
    // 调用伴生对象中的 fromString 方法，从字符串创建枚举实例
    AfterSalesStatus.fromString(p.getText)
  }
}