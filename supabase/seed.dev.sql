-- DEVELOPMENT-ONLY SEED — do NOT run on production.
-- Plausible Ranchi fleet (12 bikes) matching src/lib/seed.ts. Run after 0001+0002.
insert into public.bikes (id,name,brand,model,registration_number,description,category,engine_capacity,mileage,transmission,fuel_type,hourly_price,daily_price,security_deposit,status) values
('11111111-1111-4111-8111-111111111111','Royal Enfield Classic 350','Royal Enfield','Classic 350','JH01-AB-1234','The iconic thump — comfortable cruiser for city rides and highway runs around Ranchi.','cruiser',349,35,'Manual','Petrol',120,1200,3000,'active'),
('22222222-2222-4222-8222-222222222222','Honda Activa 6G','Honda','Activa 6G','JH01-CD-5678','Effortless city scooter — easy to ride, great mileage, ideal for daily errands.','scooter',110,60,'Automatic','Petrol',50,500,1500,'active'),
('33333333-3333-4333-8333-333333333333','KTM Duke 200','KTM','Duke 200','JH01-EF-9012','Sharp, quick and fun — a lightweight street bike for riders who like a bit of thrill.','sports',200,33,'Manual','Petrol',150,1500,4000,'active'),
('44444444-4444-4444-8444-444444444444','Hero Splendor Plus','Hero','Splendor Plus','JH01-GH-3456','India''s trusted commuter — dependable, fuel-efficient and easy on every road.','commuter',98,68,'Manual','Petrol',40,400,1000,'active'),
('55555555-5555-4555-8555-555555555555','TVS Jupiter 110','TVS','Jupiter 110','JH01-IJ-7890','Comfortable family scooter with under-seat storage and a smooth ride.','scooter',110,58,'Automatic','Petrol',50,500,1500,'active'),
('66666666-6666-4666-8666-666666666666','Yamaha FZ-S V3','Yamaha','FZ-S V3','JH01-KL-1122','Muscular street styling with refined handling for city and highway.','sports',149,45,'Manual','Petrol',100,1000,2500,'active'),
('77777777-7777-4777-8777-777777777777','Royal Enfield Hunter 350','Royal Enfield','Hunter 350','JH01-MN-3344','A nimble, modern Royal Enfield — classic character, city-friendly size.','cruiser',349,36,'Manual','Petrol',110,1100,3000,'active'),
('88888888-8888-4888-8888-888888888888','Suzuki Access 125','Suzuki','Access 125','JH01-OP-5566','Smooth, powerful scooter — comfortable for two-up rides across the city.','scooter',125,55,'Automatic','Petrol',60,600,1500,'active'),
('99999999-9999-4999-8999-999999999999','Bajaj Pulsar NS200','Bajaj','Pulsar NS200','JH01-QR-7788','Sporty naked bike with strong pickup — a favourite for weekend rides.','sports',200,36,'Manual','Petrol',130,1300,3500,'active'),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Hero HF Deluxe','Hero','HF Deluxe','JH01-ST-9900','Simple, economical commuter — the lowest-cost way to get around Ranchi.','commuter',97,70,'Manual','Petrol',35,350,1000,'active'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','KTM 250 Adventure','KTM','250 Adventure','JH01-UV-1212','Ready for longer rides — comfortable ADV for highways and weekend escapes.','adventure',250,32,'Manual','Petrol',180,1800,5000,'active'),
('cccccccc-cccc-4ccc-8ccc-cccccccccccc','Vespa Classic 150','Vespa','Classic 150','JH01-WX-3434','Premium Italian style — turn heads while cruising Ranchi''s streets.','scooter',150,45,'Automatic','Petrol',120,1200,3000,'active')
on conflict (id) do nothing;
