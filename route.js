/**
 * Individual Project API - Get, Update, Delete specific projects
 * Implements DeepTech project management with cognitive analysis
 */

import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

/**
 * GET /api/projects/[id] - Get a specific project by ID
 */
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const projectId = params.id;

    if (!projectId || isNaN(parseInt(projectId))) {
      return Response.json({ error: "Invalid project ID" }, { status: 400 });
    }

    // Get project with user ownership check
    const projectQuery = `
      SELECT * FROM projects 
      WHERE id = $1 AND user_id = $2
    `;

    const result = await sql(projectQuery, [projectId, userId]);

    if (result.length === 0) {
      return Response.json({ error: "Project not found" }, { status: 404 });
    }

    const project = result[0];

    return Response.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return Response.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

/**
 * PUT /api/projects/[id] - Update a specific project
 */
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const projectId = params.id;

    if (!projectId || isNaN(parseInt(projectId))) {
      return Response.json({ error: "Invalid project ID" }, { status: 400 });
    }

    const body = await request.json();

    // Check if project exists and belongs to user
    const existingProject = await sql(
      "SELECT id FROM projects WHERE id = $1 AND user_id = $2",
      [projectId, userId],
    );

    if (existingProject.length === 0) {
      return Response.json({ error: "Project not found" }, { status: 404 });
    }

    // Build dynamic update query
    const updateFields = [];
    const updateValues = [];
    let paramCount = 0;

    const allowedFields = {
      title: "title",
      prompt: "prompt",
      technologies: "technologies",
      projectType: "project_type",
      generatedCode: "generated_code",
      cssCode: "css_code",
      explanation: "explanation",
      cognitiveRationale: "cognitive_rationale",
      fileStructure: "file_structure",
      improvements: "improvements",
      complexityLevel: "complexity_level",
      cognitiveLoad: "cognitive_load",
      userInteractions: "user_interactions",
      learningPatterns: "learning_patterns",
    };

    // Only update provided fields
    Object.entries(allowedFields).forEach(([bodyKey, dbField]) => {
      if (body[bodyKey] !== undefined) {
        paramCount++;
        updateFields.push(`${dbField} = $${paramCount}`);
        updateValues.push(body[bodyKey]);
      }
    });

    if (updateFields.length === 0) {
      return Response.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    // Add WHERE clause parameters
    updateValues.push(projectId, userId);
    const whereParams = `$${paramCount + 1}, $${paramCount + 2}`;

    const updateQuery = `
      UPDATE projects 
      SET ${updateFields.join(", ")}
      WHERE id = ${whereParams.split(", ")[0]} AND user_id = ${whereParams.split(", ")[1]}
      RETURNING *
    `;

    const result = await sql(updateQuery, updateValues);
    const updatedProject = result[0];

    return Response.json({
      success: true,
      project: updatedProject,
      message: "Project updated successfully",
    });
  } catch (error) {
    console.error("PUT /api/projects/[id] error:", error);
    return Response.json(
      { error: "Failed to update project" },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/projects/[id] - Delete a specific project
 */
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const projectId = params.id;

    if (!projectId || isNaN(parseInt(projectId))) {
      return Response.json({ error: "Invalid project ID" }, { status: 400 });
    }

    // Delete project with user ownership check
    const deleteQuery = `
      DELETE FROM projects 
      WHERE id = $1 AND user_id = $2
      RETURNING id, title
    `;

    const result = await sql(deleteQuery, [projectId, userId]);

    if (result.length === 0) {
      return Response.json({ error: "Project not found" }, { status: 404 });
    }

    const deletedProject = result[0];

    return Response.json({
      success: true,
      message: `Project "${deletedProject.title}" deleted successfully`,
      deletedProject: {
        id: deletedProject.id,
        title: deletedProject.title,
      },
    });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return Response.json(
      { error: "Failed to delete project" },
      { status: 500 },
    );
  }
}
