import type { Model, SortOrder } from "mongoose";
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { dbConnect, isDatabaseConfigured, isValidObjectId } from "@/lib/mongodb";
import type { AdminPermission } from "@/types/portfolio";

interface CrudOptions<TInput extends Record<string, unknown>> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  schema: ZodType<TInput>;
  sort?: Record<string, SortOrder>;
  resourceName: string;
  permission?: AdminPermission;
  buildFilter?: (request: NextRequest) => Record<string, unknown>;
  transformInput?: (
    data: TInput,
    adminId: string,
    isCreate: boolean
  ) => Record<string, unknown>;
}

export function createCollectionHandlers<TInput extends Record<string, unknown>>(
  options: CrudOptions<TInput>
) {
  const {
    model,
    schema,
    sort = { order: 1, createdAt: -1 },
    buildFilter,
    transformInput,
  } = options;

  async function GET(request: NextRequest) {
    try {
      if (!isDatabaseConfigured()) {
        return jsonOk([]);
      }
      await dbConnect();
      const filter = buildFilter ? buildFilter(request) : {};
      const items = await model.find(filter).sort(sort).lean();
      return jsonOk(items);
    } catch (error) {
      return handleApiError(error, `Failed to load ${options.resourceName}`);
    }
  }

  async function POST(request: NextRequest) {
    const { session, response } = await requireAdminApi(options.permission ?? "content");
    if (response || !session) return response!;

    try {
      const body = await request.json();
      const parsed = schema.parse(body);
      const payload = transformInput
        ? transformInput(parsed, session.user.id, true)
        : { ...parsed, createdBy: session.user.id };

      const created = await model.create(payload);
      revalidatePortfolioPaths();
      return jsonOk(created, 201);
    } catch (error) {
      return handleApiError(error, `Failed to create ${options.resourceName}`);
    }
  }

  return { GET, POST };
}

export function createItemHandlers<TInput extends Record<string, unknown>>(
  options: CrudOptions<TInput>
) {
  const { model, schema, transformInput, resourceName } = options;

  async function GET(
    _request: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    try {
      const { id } = await context.params;
      if (!isValidObjectId(id)) {
        return jsonError(`Invalid ${resourceName} ID`, 400);
      }
      if (!isDatabaseConfigured()) {
        return jsonError("Database not configured", 503);
      }
      await dbConnect();
      const item = await model.findById(id).lean();
      if (!item) {
        return jsonError(`${resourceName} not found`, 404);
      }
      return jsonOk(item);
    } catch (error) {
      return handleApiError(error, `Failed to fetch ${resourceName}`);
    }
  }

  async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    const { session, response } = await requireAdminApi(options.permission ?? "content");
    if (response || !session) return response!;

    try {
      const { id } = await context.params;
      if (!isValidObjectId(id)) {
        return jsonError(`Invalid ${resourceName} ID`, 400);
      }

      const body = await request.json();
      const parsed = schema.parse(body);
      const payload = transformInput
        ? transformInput(parsed, session.user.id, false)
        : { ...parsed };

      const updated = await model
        .findByIdAndUpdate(
          id,
          { $set: payload },
          { returnDocument: "after", runValidators: true }
        )
        .lean();

      if (!updated) {
        return jsonError(`${resourceName} not found`, 404);
      }

      revalidatePortfolioPaths();
      return jsonOk(updated);
    } catch (error) {
      return handleApiError(error, `Failed to update ${resourceName}`);
    }
  }

  async function DELETE(
    _request: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    const { response } = await requireAdminApi(options.permission ?? "content");
    if (response) return response;

    try {
      const { id } = await context.params;
      if (!isValidObjectId(id)) {
        return jsonError(`Invalid ${resourceName} ID`, 400);
      }

      const deleted = await model.findByIdAndDelete(id).lean();
      if (!deleted) {
        return jsonError(`${resourceName} not found`, 404);
      }

      revalidatePortfolioPaths();
      return jsonOk({ deleted: true, id });
    } catch (error) {
      return handleApiError(error, `Failed to delete ${resourceName}`);
    }
  }

  return { GET, PUT, DELETE };
}
