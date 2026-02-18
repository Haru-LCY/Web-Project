package Utils

import Common.API.PlanContext
import Objects.OrderService.OrderItem
import cats.effect.IO
import Objects.UserService.{Address, AddressRegion}

case object PriceComputationProcess {
  def computePrice(items: List[OrderItem], address: Address)(using PlanContext): IO[(Double, Double)] = {
    val itemsTotal = items.map { orderitem => orderitem.price * orderitem.number }.sum
    val deliveryFee = address.region match {
      case AddressRegion.RegionA => 1.0
      case AddressRegion.RegionB => 2.0
      case AddressRegion.RegionC => 3.0
    }
    IO.pure((itemsTotal, deliveryFee))
  }
}