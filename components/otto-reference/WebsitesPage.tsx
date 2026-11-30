
import React from "react";
import { PageFrame, Metrics, Panel, Status, SearchBox, DataTable } from "./reference-ui";

export default function WebsitesPage() {
  return <PageFrame eyebrow="OTTO DIGITAL" title="المواقع والمتاجر" subtitle="تابع تطوير المواقع والمتاجر وطلبات التحسين والتسليم." action="＋ إضافة مشروع">
    <Metrics items={[
      { label: "إجمالي المشاريع", value: "8" },
      { label: "قيد التطوير", value: "3" },
      { label: "بانتظار العميل", value: "2" },
      { label: "تم التسليم", value: "3" }
    ]} />
    <Panel title="مشاريع المواقع والمتاجر" hint="نظرة تشغيلية على المشاريع الرقمية">
      <div className="otto-demo-toolbar"><SearchBox placeholder="ابحث عن مشروع أو عميل..." /><Status tone="purple">جميع المشاريع</Status></div>
      <DataTable headers={["المشروع", "العميل", "نوع الخدمة", "موعد التسليم", "الحالة"]} rows={[
        [<b key="floria-title">متجر فلوريا</b>, "Floria", "متجر إلكتروني", "08 ديسمبر 2026", <Status key="floria-status" tone="good">قيد التطوير</Status>],
        [<b key="nama-title">موقع نماء</b>, "نماء العقارية", "موقع تعريفي", "12 ديسمبر 2026", <Status key="nama-status" tone="warn">بانتظار المحتوى</Status>],
        [<b key="afaq-title">منصة آفاق</b>, "شركة آفاق", "موقع أعمال", "18 ديسمبر 2026", <Status key="afaq-status">مراجعة داخلية</Status>],
        [<b key="ruba-title">متجر رُبى</b>, "رُبى", "متجر إلكتروني", "تم التسليم", <Status key="ruba-status" tone="good">مكتمل</Status>]
      ]} />
    </Panel>
    <div className="otto-demo-two">
      <Panel title="توزيع مراحل التنفيذ">
        {[["التخطيط", 2], ["التصميم", 1], ["التطوير", 3], ["المراجعة والتسليم", 2]].map(([name, value]) =>
          <div className="otto-demo-count-row" key={String(name)}><span>{name}</span><b>{value} مشاريع</b></div>
        )}
      </Panel>
      <Panel title="طلبات التحسين">
        <div className="otto-demo-activity"><b>تحسين صفحة المنتجات</b><small>متجر فلوريا · أولوية مرتفعة</small><Status tone="warn">قيد التنفيذ</Status></div>
        <div className="otto-demo-activity"><b>إضافة نموذج تواصل</b><small>موقع نماء · أولوية متوسطة</small><Status>مجدول</Status></div>
      </Panel>
    </div>
  </PageFrame>;
}
