
import React from "react";
import { PageFrame, Metrics, Panel, Status, SearchBox, DataTable } from "./reference-ui";

export default function RealEstatePage() {
  return <PageFrame eyebrow="OTTO REAL ESTATE" title="استوديو التسويق العقاري" subtitle="نظّم العقارات والمواد التسويقية وتابع جاهزية الحملات." action="＋ إضافة عقار">
    <Metrics items={[
      { label: "إجمالي العقارات", value: "12", note: "ضمن سجل الوكالة" },
      { label: "قيد التسويق", value: "7", note: "عقارات نشطة" },
      { label: "جاهزة للنشر", value: "3", note: "اكتملت موادها" },
      { label: "تحتاج استكمال", value: "2", note: "صور أو تفاصيل ناقصة" }
    ]} />
    <Panel title="سجل العقارات" hint="عرض تجريبي لبيانات العقارات المسجلة">
      <div className="otto-demo-toolbar"><SearchBox placeholder="ابحث باسم العقار أو العميل..." /><Status tone="purple">كل العقارات</Status></div>
      <DataTable headers={["العقار", "العميل", "المدينة", "الحالة", "المواد التسويقية"]} rows={[
        [<b key="villa-name">فيلا النخيل</b>, "نماء العقارية", "بريدة", <Status key="villa-status" tone="good">جاهز للتسويق</Status>, "12 ملفًا"],
        [<b key="towers-name">أبراج الندى</b>, "شركة آفاق", "الرياض", <Status key="towers-status" tone="warn">قيد التجهيز</Status>, "6 ملفات"],
        [<b key="townhouse-name">تاون هاوس المروج</b>, "نماء العقارية", "جدة", <Status key="townhouse-status">قيد المراجعة</Status>, "9 ملفات"],
        [<b key="land-name">أرض الياسمين</b>, "مستثمر خاص", "القصيم", <Status key="land-status" tone="good">منشور</Status>, "4 ملفات"]
      ]} />
    </Panel>
    <div className="otto-demo-two">
      <Panel title="جاهزية المحتوى" hint="حالة الملفات لكل عقار">
        <div className="otto-demo-progress-list">
          {[["الصور الاحترافية", 82], ["الفيديو", 64], ["الوصف العقاري", 91], ["بيانات التواصل", 100]].map(([name, value]) =>
            <div className="otto-demo-progress" key={String(name)}><div><span>{name}</span><b>{value}%</b></div><i><em style={{ width: `${value}%` }} /></i></div>
          )}
        </div>
      </Panel>
      <Panel title="آخر النشاطات">
        <div className="otto-demo-activity"><b>تم تحديث بيانات فيلا النخيل</b><small>منذ 25 دقيقة · نماء العقارية</small></div>
        <div className="otto-demo-activity"><b>تمت إضافة صور لأبراج الندى</b><small>أمس · فريق المحتوى</small></div>
        <div className="otto-demo-activity"><b>تم اعتماد وصف تاون هاوس المروج</b><small>قبل يومين · مدير الحساب</small></div>
      </Panel>
    </div>
  </PageFrame>;
}
