export const SAMPLE_DATASETS = {
  orders_csv: {
    id: 'orders_csv',
    label: 'Messy Customer Orders (.csv)',
    fileType: 'csv',
    defaultOutputName: 'cleaned_customer_orders',
    sheets: {
      Orders: {
        headers: ['order_raw', 'customer_name', 'phone_raw', 'email_raw', 'amount_raw', 'status_tag'],
        rows: [
          { order_raw: '  INV #00492 - Express  ', customer_name: 'ada   okafor', phone_raw: '+234 (803) 555-0199', email_raw: 'ADA.OKAFOR+vip@GMAIL.COM', amount_raw: 'NGN 45,500.00', status_tag: '[PAID] priority' },
          { order_raw: 'INV #00493-Standard', customer_name: 'tunde   balogun', phone_raw: '0802-441-8820', email_raw: 'tunde.b@shopng.org', amount_raw: '₦18,250', status_tag: '[PENDING] review' },
          { order_raw: '  INV #00494 - Pickup', customer_name: 'chioma   eze', phone_raw: '+234 701 990 1234', email_raw: 'chioma.eze@lagosmail.com', amount_raw: 'NGN 92,000.50', status_tag: '[PAID] verified' },
          { order_raw: 'INV #00495 - Cancelled', customer_name: 'ibrahim   musa', phone_raw: '0909.332.1100', email_raw: 'i.musa@abujatech.io', amount_raw: '₦0.00', status_tag: '[CANCELLED] void' },
          { order_raw: '  INV #00496 - Express', customer_name: 'ngozi   nwosu', phone_raw: '+234-812-774-6501', email_raw: 'ngozi@studio.co', amount_raw: 'NGN 31,800', status_tag: '[PAID] priority' },
          { order_raw: 'INV #00497 - Standard', customer_name: 'david   adebayo', phone_raw: '0816 220 9087', email_raw: 'david.a@enterprise.ng', amount_raw: '₦64,400.75', status_tag: '[PENDING] review' },
        ],
      },
    },
  },
  inventory_xlsx: {
    id: 'inventory_xlsx',
    label: 'Messy Store Inventory (.xlsx)',
    fileType: 'xlsx',
    defaultOutputName: 'cleaned_store_inventory',
    sheets: {
      Products: {
        headers: ['sku_code', 'product_title', 'unit_price', 'stock_note', 'warehouse'],
        rows: [
          { sku_code: ' sku-101a ', product_title: 'Wireless   Mechanical Keyboard (65%)', unit_price: '$89.99 USD', stock_note: 'Qty: 42 units - Aisle B3', warehouse: 'lagos-hub-01' },
          { sku_code: 'SKU-102B', product_title: 'USB-C   Hub   7-in-1 Adapter', unit_price: '$34.50', stock_note: 'Qty: 118 units - Aisle A1', warehouse: 'lagos-hub-01' },
          { sku_code: '  sku-103c', product_title: 'Ergonomic   Vertical   Mouse', unit_price: '$49.00 USD', stock_note: 'Qty: 7 units - Low Stock', warehouse: 'abuja-hub-02' },
          { sku_code: 'SKU-104D  ', product_title: '27"   IPS   Monitor Stand', unit_price: '$129.95', stock_note: 'Qty: 25 units - Aisle C4', warehouse: 'lagos-hub-01' },
          { sku_code: 'sku-105e', product_title: 'Noise-Cancelling   Studio   Headset', unit_price: '$159.00 USD', stock_note: 'Qty: 14 units - Aisle B1', warehouse: 'ph-hub-03' },
        ],
      },
      Suppliers: {
        headers: ['vendor_id', 'contact_info', 'lead_time_raw', 'country_code'],
        rows: [
          { vendor_id: 'vnd_09', contact_info: 'Apex Supply <sales@apexsupply.com>', lead_time_raw: 'approx. 10 days', country_code: '  ng  ' },
          { vendor_id: 'VND_14', contact_info: 'Kova Electronics <hello@kova.io>', lead_time_raw: '5-7 business days', country_code: '  us  ' },
          { vendor_id: 'vnd_22', contact_info: 'Nordic Parts <orders@nordicparts.se>', lead_time_raw: '14 days', country_code: '  se  ' },
        ],
      },
    },
  },
};

/** Converts a built-in sample into the same "dataset" shape file imports produce. */
export function sampleToDataset(key) {
  const s = SAMPLE_DATASETS[key];
  if (!s) return null;
  return {
    title: s.label,
    outputName: s.defaultOutputName,
    format: s.fileType,
    sheets: s.sheets,
    activeSheet: Object.keys(s.sheets)[0],
    sourceText: null,
  };
}
