// import { motion } from "framer-motion";

// export default function MetricCard({ title, value, detail, icon: Icon, accent = "bg-clinic-50 text-clinic-700" }) {
//   return (
//     <motion.section
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel"
//     >
//       <div className="flex items-start justify-between gap-4">
//         <div>
//           <p className="text-sm font-medium text-slate-500">{title}</p>
//           <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
//           {detail && <p className="mt-1 text-sm text-slate-500">{detail}</p>}
//         </div>
//         {Icon && (
//           <div className={`rounded-lg p-3 ${accent}`}>
//             <Icon className="h-5 w-5" />
//           </div>
//         )}
//       </div>
//     </motion.section>
//   );
// }
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  accent = "bg-clinic-50 text-clinic-700",
  to
}) {
  const content = (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel transition hover:border-clinic-200 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-950">
            {value}
          </p>

          {detail && (
            <p className="mt-1 text-sm text-slate-500">
              {detail}
            </p>
          )}
        </div>

        {Icon && (
          <div className={`rounded-lg p-3 ${accent}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </motion.section>
  );

  if (to) {
    return (
      <Link to={to} className="block">
        {content}
      </Link>
    );
  }

  return content;
}