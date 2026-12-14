-- ===========================================================================
-- Sample data for the Kelantan Chinese Chamber of Commerce directory.
-- Run AFTER schema.sql. Mirrors src/lib/sample-data.ts.
-- Safe to re-run: uses upserts (on conflict do update / do nothing).
-- ===========================================================================

insert into sk_membership_tiers (id, name_zh, name_en, rank) values
  ('tier-exec',     '理事',     'Committee',       1),
  ('tier-ordinary', '普通会员', 'Ordinary Member', 2)
on conflict (id) do update set
  name_zh = excluded.name_zh, name_en = excluded.name_en, rank = excluded.rank;

insert into sk_categories (id, slug, name_zh, name_en, icon) values
  ('cat-fnb',          'food-beverage',         '餐饮美食', 'Food & Beverage',       '🍜'),
  ('cat-retail',       'retail',                '零售商贸', 'Retail & Trading',      '🛍️'),
  ('cat-construction', 'construction',          '建筑工程', 'Construction',          '🏗️'),
  ('cat-hardware',     'hardware',              '五金建材', 'Hardware & Materials',  '🔧'),
  ('cat-jewellery',    'gold-jewellery',        '金饰珠宝', 'Gold & Jewellery',      '💍'),
  ('cat-automotive',   'automotive',            '汽车服务', 'Automotive',            '🚗'),
  ('cat-agriculture',  'agriculture',           '农业种植', 'Agriculture',           '🌾'),
  ('cat-services',     'professional-services', '专业服务', 'Professional Services', '💼')
on conflict (id) do update set
  slug = excluded.slug, name_zh = excluded.name_zh,
  name_en = excluded.name_en, icon = excluded.icon;

insert into sk_members (
  id, slug, status, featured, company_name_zh, company_name_en, contact_person,
  position_zh, position_en, phone, whatsapp, email, website,
  address_zh, address_en, google_maps_url, description_zh, description_en,
  established_year, joined_year, tier_id
) values
  ('m-001','jin-long-restaurant','active',true,'金龙海鲜楼','Kim Long Seafood Restaurant','Tan Ah Kow 陈亚九','董事经理','Managing Director','+609-748 1234','60127481234','info@kimlongseafood.my','https://kimlongseafood.my','吉兰丹哥打峇鲁苏丹耶哈耶路 88 号','88 Jalan Sultan Yahya Petra, Kota Bharu, Kelantan','https://maps.google.com/?q=Kota+Bharu+Kelantan','创立于 1985 年的老字号海鲜餐馆，主打新鲜本地海产与地道潮州风味，是本地喜宴与商务宴请的首选。','A heritage seafood restaurant established in 1985, serving fresh local catch and authentic Teochew cuisine — a favourite venue for wedding banquets and business dinners.',1985,1990,'tier-exec'),
  ('m-002','seng-huat-hardware','active',true,'成发五金有限公司','Seng Huat Hardware Sdn Bhd','Lim Boon Seng 林文成','总经理','General Manager','+609-744 5678','60197445678','sales@senghuat.com.my',null,'吉兰丹哥打峇鲁贸易花园商业区 12-14 号','12-14 Taman Perdagangan, Kota Bharu, Kelantan','https://maps.google.com/?q=Kota+Bharu+Kelantan','供应建筑五金、水电器材及工业工具的批发与零售商，服务本州承包商与工程公司超过三十年。','Wholesale and retail supplier of construction hardware, plumbing, electrical fittings and industrial tools, serving contractors across the state for over three decades.',1988,1992,'tier-ordinary'),
  ('m-003','golden-phoenix-jewellery','active',true,'金凤凰珠宝金行','Golden Phoenix Jewellery','Wong Mei Ling 黄美玲','执行董事','Executive Director','+609-743 8899','60167438899','contact@goldenphoenix.my','https://goldenphoenix.my','吉兰丹哥打峇鲁大街金行街 5 号','5 Jalan Kebun Sultan, Kota Bharu, Kelantan','https://maps.google.com/?q=Jalan+Kebun+Sultan+Kota+Bharu','专营足金饰品、婚嫁金饰与投资金条的老牌金行，工艺精湛，信誉超过五十年。','A trusted goldsmith of over fifty years, specialising in pure gold ornaments, bridal jewellery and investment-grade gold bars.',1972,1980,'tier-exec'),
  ('m-004','bina-jaya-construction','active',false,'建佳工程有限公司','Bina Jaya Construction Sdn Bhd','Ong Chin Huat 王振发','董事','Director','+609-765 3210','60123653210','admin@binajaya.com.my',null,'吉兰丹哥打峇鲁工业区第 3 路 27 号','Lot 27, Jalan 3, Kawasan Perindustrian, Kota Bharu, Kelantan',null,'承接住宅、商业与基础设施工程的建筑公司，拥有 CIDB G7 执照，工程遍布吉兰丹与登嘉楼。','A CIDB G7-licensed builder undertaking residential, commercial and infrastructure projects across Kelantan and Terengganu.',2001,2005,'tier-ordinary'),
  ('m-005','hong-thai-trading','active',false,'丰泰贸易商行','Hong Thai Trading','Chua Seng Hock 蔡成福','东主','Proprietor','+609-741 2020','60195412020','hongthai.trading@gmail.com',null,'吉兰丹哥打峇鲁旧巴刹路 33 号','33 Jalan Pasar Lama, Kota Bharu, Kelantan','https://maps.google.com/?q=Pasar+Lama+Kota+Bharu','经营干粮、南北货与进口食品的批发商，供应本地餐馆、杂货店与超市。','Wholesaler of dried goods, provisions and imported foodstuffs, supplying restaurants, grocers and supermarkets across the region.',1995,1998,'tier-ordinary'),
  ('m-006','thye-seng-motor','active',false,'泰成汽车维修中心','Thye Seng Motor Service','Goh Kah Wai 吴家伟','负责人','Principal','+609-747 6060','60134476060',null,null,'吉兰丹哥打峇鲁班丁路 9 号','9 Jalan Pintu Pong, Kota Bharu, Kelantan',null,'提供各品牌汽车维修、保养与冷气服务的车厂，技师经验丰富，收费公道。','A multi-brand workshop offering vehicle repair, servicing and air-conditioning work, with experienced technicians and fair pricing.',2008,2012,'tier-ordinary'),
  ('m-007','green-field-agro','active',true,'绿野农业种植','Green Field Agro Plantation','Teoh Lian Hock 张连福','总经理','General Manager','+609-780 4545','60127804545','info@greenfieldagro.my','https://greenfieldagro.my','吉兰丹话望生区绿野园丘','Green Field Estate, Gua Musang, Kelantan','https://maps.google.com/?q=Gua+Musang+Kelantan','经营油棕与榴梿种植园，并从事农产品收购与出口，推动本州现代化农业发展。','Operator of oil palm and durian plantations, and an exporter of agricultural produce, advancing modern agriculture in the state.',2010,2014,'tier-ordinary'),
  ('m-008','lee-associates','active',false,'李氏会计事务所','Lee & Associates','Lee Chee Meng 李志明','执业会计师','Chartered Accountant','+609-746 1188','60167461188','enquiry@leeassociates.my','https://leeassociates.my','吉兰丹哥打峇鲁商业中心 2 楼 A-08','A-08, 2nd Floor, Kota Bharu Business Centre, Kelantan',null,'提供审计、税务咨询与公司秘书服务的专业会计事务所，服务本地中小企业。','A professional accounting firm providing audit, tax advisory and company secretarial services to local SMEs.',2006,2009,'tier-exec')
on conflict (id) do update set
  slug = excluded.slug, status = excluded.status, featured = excluded.featured,
  company_name_zh = excluded.company_name_zh, company_name_en = excluded.company_name_en,
  contact_person = excluded.contact_person, position_zh = excluded.position_zh,
  position_en = excluded.position_en, phone = excluded.phone, whatsapp = excluded.whatsapp,
  email = excluded.email, website = excluded.website, address_zh = excluded.address_zh,
  address_en = excluded.address_en, google_maps_url = excluded.google_maps_url,
  description_zh = excluded.description_zh, description_en = excluded.description_en,
  established_year = excluded.established_year, joined_year = excluded.joined_year,
  tier_id = excluded.tier_id;

insert into sk_member_categories (member_id, category_id) values
  ('m-001','cat-fnb'),
  ('m-002','cat-hardware'), ('m-002','cat-retail'),
  ('m-003','cat-jewellery'), ('m-003','cat-retail'),
  ('m-004','cat-construction'),
  ('m-005','cat-retail'), ('m-005','cat-fnb'),
  ('m-006','cat-automotive'),
  ('m-007','cat-agriculture'),
  ('m-008','cat-services')
on conflict (member_id, category_id) do nothing;

-- Coordinates (Kota Bharu area; Gua Musang for the plantation).
update sk_members set latitude = 6.1258, longitude = 102.2401 where id = 'm-001';
update sk_members set latitude = 6.1105, longitude = 102.2360 where id = 'm-002';
update sk_members set latitude = 6.1270, longitude = 102.2385 where id = 'm-003';
update sk_members set latitude = 6.0980, longitude = 102.2500 where id = 'm-004';
update sk_members set latitude = 6.1289, longitude = 102.2370 where id = 'm-005';
update sk_members set latitude = 6.1301, longitude = 102.2412 where id = 'm-006';
update sk_members set latitude = 4.8826, longitude = 101.9690 where id = 'm-007';
update sk_members set latitude = 6.1215, longitude = 102.2440 where id = 'm-008';
