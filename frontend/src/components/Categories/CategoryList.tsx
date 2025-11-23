import { Link } from "react-router-dom";
import { type ICategory } from "../../services/category.service";

interface IProps {
   categories: ICategory[];
}
const CategoryList: React.FC<IProps> = ({ categories }) => {
   return (
      <>
         {(categories || []).map(({ id, image, name, slug }) => (
            <Link
               to={`category/${slug}`}
               key={id}
               className="flex flex-col items-center flex-1 cursor-pointer"
            >
               <figure className="w-[122px] h-[122px] bg-gray-200 rounded-full">
                  <img
                     src={`/images/${image}`}
                     alt="fruits-vegetables"
                     className="w-full h-full object-cover"
                  />
               </figure>
               <h2 className="mt-2 font-medium text-[#030712] text-center">
                  {name}
               </h2>
            </Link>
         ))}
      </>
   );
};
export default CategoryList;
