import CoursesManager from '@/Components/domain/CoursesManager';

export default function Index(props) {
    return <CoursesManager routePrefix="admin" {...props} />;
}
