import React from "react";
import { PageFrame, Panel, Status } from "./reference-ui";


const plans = [
  { name: "Starter", price: "149", members: "2", clients: "10", tokens: "20,000", desc: "للفرق الصغيرة وبداية تنظيم العمل" },
  { name: "Growth", price: "399", members: "5", clients: "50", tokens: "100,000", desc: "للوكالات النامية وإدارة عدة عملاء", featured: true },
  { name: "Business", price: "حسب الطلب", members: "25", clients: "غير محدود", tokens: "500,000", desc: "للوكالات الكبيرة واحتياجات التشغيل المتقدمة" }
];

export default function SaaSPage() {
  return <PageFrame eyebrow="OTTO SAAS" title="منصة OTTO للاشتراكات" subtitle="خطط الاشتراك وحدود الاستخدام وإدارة الباقات." action="＋ إضافة خطة">
    <div className="otto-demo-plan-grid">
      {plans.map((plan) => <article className={`otto-demo-plan ${plan.featured ? "featured" : ""}`} key={plan.name}>
        <div className="otto-demo-plan-top"><span className="otto-demo-plan-icon">✦</span>{plan.featured ? <Status tone="purple">الأكثر اختيارًا</Status> : <Status>خطة اشتراك</Status>}</div>
        <h2>{plan.name}</h2><p>{plan.desc}</p>
        <div className="otto-demo-price">{plan.price === "حسب الطلب" ? plan.price : `${plan.price} ر.س`}<small>{plan.price === "حسب الطلب" ? "" : "/ شهريًا"}</small></div>
        <div className="otto-demo-plan-detail"><span>أعضاء الفريق</span><b>{plan.members}</b></div>
        <div className="otto-demo-plan-detail"><span>العملاء</span><b>{plan.clients}</b></div>
        <div className="otto-demo-plan-detail"><span>رموز AI الشهرية</span><b>{plan.tokens}</b></div>
        <button className="otto-demo-button secondary">عرض تفاصيل الخطة</button>
      </article>)}
    </div>
    <Panel title="حالة الاشتراكات" hint="ملخص توضيحي لإدارة اشتراكات المنصة">
      <div className="otto-demo-subscription-summary">
        <div><span>اشتراكات نشطة</span><strong>18</strong></div>
        <div><span>فترة تجريبية</span><strong>6</strong></div>
        <div><span>بانتظار التجديد</span><strong>3</strong></div>
        <div><span>إجمالي الاشتراكات</span><strong>27</strong></div>
      </div>
      <p className="otto-demo-note">الأسعار والخطط المعروضة تجريبية لأغراض العرض، ولا يوجد ربط ببوابة دفع أو فوترة فعلية.</p>
    </Panel>
  </PageFrame>;
}
