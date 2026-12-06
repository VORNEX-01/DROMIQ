from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.customers.models import Customer
from apps.fleet.models import Driver, Vehicle
from apps.routes.models import Route, RouteStop
from apps.shipments.models import Shipment, ShipmentEvent


class Command(BaseCommand):
    help = "Create or refresh the fictional DROMIQ showcase dataset."

    def handle(self, *args, **options):
        customer, _ = Customer.objects.get_or_create(
            email="operations@parcel-demo.example",
            defaults={
                "company_name": "Northstar Freight",
                "contact_name": "Operations Team",
                "phone": "+31 20 000 0000",
                "address": "Amsterdam, Netherlands",
            },
        )
        driver, _ = Driver.objects.get_or_create(
            license_number="DEMO-NL-024",
            defaults={
                "full_name": "Alex Morgan",
                "email": "driver@parcel-demo.example",
                "phone": "+31 6 0000 0024",
                "status": Driver.Status.ON_ROUTE,
            },
        )
        vehicle, _ = Vehicle.objects.get_or_create(
            vehicle_code="VAN-024",
            defaults={
                "plate_number": "DEMO-024",
                "vehicle_type": Vehicle.VehicleType.VAN,
                "make_model": "Electric delivery van",
                "capacity_kg": 1200,
                "status": Vehicle.Status.IN_TRANSIT,
            },
        )
        route, _ = Route.objects.get_or_create(
            route_code="RT-AMS-024",
            defaults={
                "name": "Amsterdam - Rotterdam",
                "status": Route.Status.IN_PROGRESS,
                "driver": driver,
                "vehicle": vehicle,
                "scheduled_date": timezone.localdate(),
            },
        )

        examples = [
            ("PRC-8F2A91C4D0", "Mason & Co.", "Amsterdam", "Rotterdam", Shipment.Status.IN_TRANSIT, 18.5),
            ("PRC-4D7B20A61E", "Atelier North", "Eindhoven", "Antwerp", Shipment.Status.OUT_FOR_DELIVERY, 7.2),
            ("PRC-1C9E53B802", "Hamburg Studio", "Utrecht", "Hamburg", Shipment.Status.DELIVERED, 24.0),
        ]

        for tracking, recipient, origin, destination, status, weight in examples:
            delivered = status == Shipment.Status.DELIVERED
            shipment, created = Shipment.objects.update_or_create(
                tracking_number=tracking,
                defaults={
                    "customer": customer,
                    "sender_name": "Northstar Freight",
                    "sender_phone": "+31 20 000 0000",
                    "recipient_name": recipient,
                    "recipient_phone": "+31 6 0000 0000",
                    "origin_address": f"Central logistics hub, {origin}",
                    "origin_city": origin,
                    "origin_country": "Netherlands",
                    "destination_address": f"Distribution point, {destination}",
                    "destination_city": destination,
                    "destination_country": {"Antwerp": "Belgium", "Hamburg": "Germany"}.get(destination, "Netherlands"),
                    "weight_kg": weight,
                    "status": status,
                    "driver": driver if not delivered else None,
                    "vehicle": vehicle if not delivered else None,
                    "route": route if origin == "Amsterdam" else None,
                    "estimated_delivery": timezone.now() + timedelta(hours=4) if not delivered else timezone.now() - timedelta(hours=3),
                    "delivered_at": timezone.now() - timedelta(hours=3) if delivered else None,
                },
            )
            if created or not shipment.events.exists():
                ShipmentEvent.objects.create(
                    shipment=shipment,
                    new_status=shipment.status,
                    note="Shipment processed at regional distribution facility.",
                    location_label=shipment.destination_city,
                )

        if not route.stops.exists():
            RouteStop.objects.create(route=route, sequence=1, address="Central logistics hub", city="Amsterdam", latitude=52.3676, longitude=4.9041)
            RouteStop.objects.create(route=route, sequence=2, address="Distribution centre", city="Rotterdam", latitude=51.9244, longitude=4.4777)

        self.stdout.write(self.style.SUCCESS("DROMIQ showcase data is ready (3 shipments, fleet and route records)."))
