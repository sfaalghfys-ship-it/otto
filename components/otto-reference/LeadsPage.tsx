
import React from "react";
import { PageFrame, Metrics, Panel, Status, SearchBox, DataTable } from "./reference-ui";

export default function LeadsPage() {
  return <PageFrame eyebrow="OTTO CRM" title="العملاء المحتملون" subtitle="استقبل العملاء المحتملين ونظّم المتابعة وفرص البيع." action="＋ إضافة عميل محتمل">
    <Metrics items={[
      { label: "إجمالي العملاء المحتملين", value: "48" },
      { label: "عملاء جدد", value: "14" },
      { label: "قيد المتابعة", value: "21" },
      { label: "فرص مؤهلة", value: "13" }
    ]} />
    <Panel title="سجل العملاء المحتملين" hint="بيانات افتراضية لعرض شكل إدارة العملاء">
      <div className="otto-demo-toolbar"><SearchBox placeholder="ابحث بالاسم أو رقم التواصل..." /><Status tone="purple">كل الحالات</Status></div>
      <DataTable headers={["العميل", "الخدمة المطلوبة", "مصدر العميل", "المسؤول", "الحالة"]} rows={[
        [<b key="sara-name">سارة العتيبي</b>, "إدارة حسابات التواصل", "Instagram", "منى عبدالرحمن", <Status key="sara-status" tone="warn">متابعة اليوم</Status>],
        [<b key="abdullah-name">عبدالله الحربي</b>, "تسويق عقاري", "إحالة", "عبدالعزيز علي", <Status key="abdullah-status" tone="good">مؤهل</Status>],
        [<b key="abaad-name">شركة أبعاد</b>, "موقع إلكتروني", "الموقع", "منى عبدالرحمن", <Status key="abaad-status">تم التواصل</Status>],
        [<b key="noura-name">نورة القحطاني</b>, "حملة إعلانية", "Snapchat", "عبدالعزيز علي", <Status key="noura-status" tone="purple">عميل جديد</Status>]
      ]} />
    </Panel>
    <div className="otto-demo-two">
      <Panel title="قمع تحويل العملاء" hint="من أول تواصل إلى فرصة مؤهلة">
        {[["عميل جديد", 48, 100], ["تم التواصل", 34, 71], ["مهتم", 21, 44], ["فرصة مؤهلة", 13, 27]].map(([label, count, width]) =>
          <div className="otto-demo-funnel" key={String(label)}><div><span>{label}</span><b>{count}</b></div><i><em style={{ width: `${width}%` }} /></i></div>
        )}
      </Panel>
      <Panel title="متابعات مستحقة">
        <div className="otto-demo-activity"><b>التواصل مع سارة العتيبي</b><small>اليوم · إدارة حسابات التواصل</small></div>
        <div className="otto-demo-activity"><b>إرسال عرض سعر لشركة أبعاد</b><small>غدًا · موقع إلكتروني</small></div>
      </Panel>
    </div>
  </PageFrame>;
}
