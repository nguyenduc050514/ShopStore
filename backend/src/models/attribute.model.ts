import mongoose, { Schema, Types } from "mongoose";

export interface IAttributeValue extends Document {
   value: string;
   slug: string;
}

export interface IAttribute extends Document {
   attribute_id: Types.ObjectId;
   value_id: Types.ObjectId;
}

const AttributeValueSchema = new Schema<IAttributeValue>(
   {
      value: { type: String, required: true },
      slug: { type: String, required: true },
   },
   { collection: "attribute_values" }
);

const AttributeSchema = new Schema<IAttribute>(
   {
      attribute_id: {
         type: Schema.Types.ObjectId,
         ref: "Attribute",
         required: true,
      },
      value_id: {
         type: Schema.Types.ObjectId,
         ref: "AttributeValue",
         required: true,
      },
   },
   {
      _id: false,
      toJSON: {
         transform: (_, ret: any) => {
            if (ret.attribute_id && ret.value_id) {
               return {
                  name: ret.attribute_id.name,
                  slug: ret.attribute_id.slug,
                  value: ret.value_id.value,
                  slug_value: ret.value_id.slug,
               };
            }
            return ret;
         },
      },
   }
);

const AttributeValue = mongoose.model<IAttributeValue>(
   "AttributeValue",
   AttributeValueSchema
);

const Attribute = mongoose.model<IAttribute>(
   "Attribute",
   AttributeSchema,
   "attributes"
);
export { Attribute, AttributeValue, AttributeSchema };
