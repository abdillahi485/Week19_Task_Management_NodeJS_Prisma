import prisma from "../lib/prisma.js";

// Simpler approach - just get all tasks
export async function getAllTasks() {
  return await prisma.task.findMany({
    include: { subtasks: true },
    orderBy: { createdAt: "desc" },
  });
}

// Get task by ID
export async function getTaskById(id) {
  try {
    // Check if task exists
    const task = await prisma.task.findUnique({
      where: { id },
      include: { subtasks: true },
    });

    // If not found, throw an error
    if (!task) {
      throw new Error("Task not found");
    }

    // If found, return the task with subtasks included
    return task;

  } catch (error) {
    throw new Error(`Error retrieving task: ${error.message}`);
  }
}

// Create new task
export async function createTask(taskData) {
  try {
    // Convert status from kebab-case to snake_case for Prisma enum
    const status =
      taskData.status === "in-progress" ? "in_progress" : taskData.status;

    // Handle dueDate conversion
    const dueDate = taskData.dueDate ? new Date(taskData.dueDate) : null;

    // Create the new task with all task data from taskData
    const task = await prisma.task.create({
      data: {
        title: taskData.title,
        description: taskData.description,
        status: status,
        priority: taskData.priority,
        dueDate: dueDate,
        assignedTo: taskData.assignedTo,
        // Create subtasks if provided in taskData.subtasks
        subtasks: taskData.subtasks ? {
          create: taskData.subtasks.map(subtask => ({
            title: subtask.title,
            description: subtask.description,
            completed: subtask.completed || false,
          }))
        } : undefined,
      },
      // Return the created task with subtasks included using the include option
      include: {
        subtasks: true,
      },
    });

    return task;

  } catch (error) {
    throw new Error(`Error creating task: ${error.message}`);
  }
}

// Update task
export async function updateTask(id, updateData) {
  try {
    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      throw new Error("Task not found");
    }

    // Convert status from kebab-case to snake_case for Prisma enum
    if (updateData.status && updateData.status === "in-progress") {
      updateData.status = "in_progress";
    }

    // Handle dueDate conversion
    if (updateData.dueDate) {
      updateData.dueDate = new Date(updateData.dueDate);
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        subtasks: true,
      },
    });

    return task;
  } catch (error) {
    throw new Error(`Error updating task: ${error.message}`);
  }
}

// Delete task
export async function deleteTask(id) {
  try {
    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id },
      include: {
        subtasks: true,
      },
    });

    if (!existingTask) {
      throw new Error("Task not found");
    }

    // Delete the task (subtasks will be deleted automatically due to cascade)
    await prisma.task.delete({
      where: { id },
    });

    return existingTask;
  } catch (error) {
    throw new Error(`Error deleting task: ${error.message}`);
  }
}

// Create subtask
export async function createSubtask(taskId, subtaskData) {
  try {
    const subtask = await prisma.subtask.create({
      data: {
        title: subtaskData.title,
        description: subtaskData.description,
        completed: subtaskData.completed || false,
        taskId: taskId,
      },
    });

    return subtask;
  } catch (error) {
    throw new Error(`Error creating subtask: ${error.message}`);
  }
}

// Update subtask
export async function updateSubtask(id, updateData) {
  try {
    const subtask = await prisma.subtask.update({
      where: { id },
      data: updateData,
    });

    return subtask;
  } catch (error) {
    throw new Error(`Error updating subtask: ${error.message}`);
  }
}

// Delete subtask
export async function deleteSubtask(id) {
  try {
    const subtask = await prisma.subtask.delete({
      where: { id },
    });

    return subtask;
  } catch (error) {
    throw new Error(`Error deleting subtask: ${error.message}`);
  }
}
